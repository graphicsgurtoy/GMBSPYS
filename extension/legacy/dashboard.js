var table;
let exportBusy = false;
let dataReady = false;

function flattenObject(obj, prefix = "", result = {}) {
    for (const key of Object.keys(obj || {})) {
        const value = obj[key];
        const newKey = prefix ? prefix + "." + key : key;

        if (value && typeof value === "object" && !Array.isArray(value)) {
            flattenObject(value, newKey, result);
        } else {
            result[newKey] = Array.isArray(value)
                ? value.join(", ")
                : value == null ? "" : value;
        }
    }
    return result;
}

async function getGMBSPYSUser() {
    const session = await GMBSPYS_AUTH.getSession();

    if (!session?.access_token) {
        throw new Error("Please login to GMBSPYS first.");
    }

    let user = await GMBSPYS_AUTH.getUser();

    if (!user && session.refresh_token) {
        await GMBSPYS_AUTH.refreshSession();
        user = await GMBSPYS_AUTH.getUser();
    }

    if (!user) {
        throw new Error("Session expired. Please login again.");
    }

    return user;
}

function showAccount(user) {
    const el = document.getElementById("accountinfo");
    if (el) el.textContent = "Logged in as: " + (user.email || "GMBSPYS User");

    const upgrade = document.getElementById("upgradebtn");
    if (upgrade) upgrade.style.display = "none";
}

async function showData() {
    try {
        const stored = await chrome.storage.local.get([
            "gmb_scraper_leads",
            "leads"
        ]);

        let leads = [];

        const saved = stored.gmb_scraper_leads;

        if (Array.isArray(saved)) {
            leads = saved;
        } else if (saved && Array.isArray(saved.leads)) {
            leads = saved.leads;
        }

        if (!leads.length && Array.isArray(stored.leads)) {
            leads = stored.leads;
        }

        const rows = leads.map(item => flattenObject(item));
        const columnsSet = new Set();

        rows.forEach(row => Object.keys(row).forEach(key => columnsSet.add(key)));

        const columns = Array.from(columnsSet).map(key => ({
            title: key,
            field: key,
            headerSort: true,
            tooltip: true
        }));

        table.setColumns(columns);
        await table.setData(rows);
        dataReady = true;

        console.log("GMBSPYS: Loaded leads:", rows.length);

        if (!rows.length) {
            console.warn("No saved leads found in extension storage.");
        }
    } catch (error) {
        console.error("Could not load saved leads:", error);
        alert("Could not load leads. Check the extension Console.");
    }
}

async function downloadData(format) {
    if (exportBusy) return;
    if (!dataReady) { alert("Please wait for leads to load."); return; }
    exportBusy = true;
    const buttons = [document.getElementById("download-csv"), document.getElementById("download-xlsx")];
    const status = document.getElementById("datastatus");
    const update = message => { if (status) status.textContent = message; };
    buttons.forEach(b => { if (b) b.disabled = true; });
    try {
        update("Verifying session…");
        await getGMBSPYSUser();
        const rows = table.getData();
        if (!rows.length) throw new Error("No leads loaded.");
        const headers = [...new Set(rows.flatMap(row => Object.keys(row)))];
        const safe = value => typeof value === "string" && /^[\s]*[=+@-]/.test(value) ? "'" + value : value ?? "";
        const csv = value => '"' + String(safe(value)).replace(/"/g, '""') + '"';
        const parts = format === "csv" ? ["\uFEFF", headers.map(csv).join(",") + "\r\n"] : null;
        const sheet = format === "xlsx" ? XLSX.utils.aoa_to_sheet([headers]) : null;
        for (let i = 0; i < rows.length; i += 250) {
            const batch = rows.slice(i, i + 250);
            if (parts) parts.push(batch.map(row => headers.map(h => csv(row[h])).join(",")).join("\r\n") + "\r\n");
            else XLSX.utils.sheet_add_aoa(sheet, batch.map(row => headers.map(h => row[h] ?? "")), {origin: -1});
            update(`Preparing ${Math.min(i + batch.length, rows.length)} / ${rows.length} records…`);
            await new Promise(resolve => setTimeout(resolve, 0));
        }
        let blob;
        if (parts) blob = new Blob(parts, {type: "text/csv;charset=utf-8"});
        else {
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, sheet, "GMBSPYS Leads");
            blob = new Blob([XLSX.write(workbook, {bookType: "xlsx", type: "array"})], {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url; link.download = `gmbspys-results.${format}`;
        try { link.click(); } finally { setTimeout(() => URL.revokeObjectURL(url), 60000); }
        update(`Download requested for ${rows.length} records. Check Chrome Downloads for completion.`);
    } catch (error) {
        console.error("Export error:", error);
        update(error.message || "Export failed.");
        alert(error.message || "Export failed.");
    } finally {
        exportBusy = false;
        buttons.forEach(b => { if (b) b.disabled = false; });
    }
}

document.addEventListener("DOMContentLoaded", async function () {
    table = new Tabulator("#example-table", {
        data: [],
        columns: [],
        layout: "fitDataStretch",
        placeholder: "No data available",
        downloadConfig: {
            columnHeaders: true
        }
    });

    table.on("tableBuilt", showData);

    document.getElementById("download-csv")?.addEventListener(
        "click", () => downloadData("csv")
    );

    document.getElementById("download-xlsx")?.addEventListener(
        "click", () => downloadData("xlsx")
    );

    try {
        const user = await getGMBSPYSUser();
        showAccount(user);
    } catch (error) {
        console.warn("GMBSPYS authentication:", error.message);
    }
});
