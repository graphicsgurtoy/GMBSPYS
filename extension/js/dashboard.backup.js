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
        throw new Error("GMBSPYS session expired. Please login again.");
    }

    return user;
}

function showAccount(user) {
    const accountInfo = document.getElementById("accountinfo");

    if (accountInfo) {
        accountInfo.innerHTML =
            `Logged in as: ${user.email || "GMBSPYS User"}`;
    }

    const upgradeBtn = document.getElementById("upgradebtn");

    if (upgradeBtn) {
        upgradeBtn.style.display = "none";
    }
}

async function downloadData(format) {
    try {
        const user = await getGMBSPYSUser();

        const rows = table.getRows();

        if (!rows.length) {
            alert("No data available to export.");
            return;
        }

        const filename =
            format === "xlsx"
                ? "gmbspys-results.xlsx"
                : "gmbspys-results.csv";

        if (format === "xlsx") {
            table.download("xlsx", filename, {
                sheetName: "GMBSPYS Leads"
            });
        } else {
            table.download("csv", filename);
        }

        console.log(
            `GMBSPYS export successful for ${user.email}: ${rows.length} records`
        );

    } catch (error) {
        console.error("GMBSPYS export error:", error);

        alert(
            error.message ||
            "Export failed. Please login to GMBSPYS first."
        );
    }
}

document.addEventListener("DOMContentLoaded", async () => {

    var table = new Tabulator("#example-table", {
        layout: "fitData",
        placeholder: "No data available",
        selectable: 1,
        downloadConfig: {
            undefinedString: ""
        }
    });

    window.table.on("tableBuilt", function () {
        showData();
    });

    const csvButton = document.getElementById("download-csv");
    const xlsxButton = document.getElementById("download-xlsx");

    if (csvButton) {
        csvButton.addEventListener("click", () => {
            downloadData("csv");
        });
    }

    if (xlsxButton) {
        xlsxButton.addEventListener("click", () => {
            downloadData("xlsx");
        });
    }

    try {
        const user = await getGMBSPYSUser();
        showAccount(user);
    } catch (error) {
        console.log("GMBSPYS auth:", error.message);

        const accountInfo = document.getElementById("accountinfo");

        if (accountInfo) {
            accountInfo.innerHTML =
                "Please login to GMBSPYS before exporting.";
        }
    }
});

