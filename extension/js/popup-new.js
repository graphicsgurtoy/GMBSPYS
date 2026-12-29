document.getElementById("open").onclick=()=>chrome.tabs.create({url:chrome.runtime.getURL("dashboard.html")});
document.getElementById("web").onclick=()=>chrome.tabs.create({url:"https://gmbspys.vercel.app/dashboard"});
document.getElementById("maps").onclick=()=>chrome.tabs.create({url:"https://www.google.com/maps"});

document.getElementById("grow").onclick=()=>chrome.tabs.create({url:"https://gmbspys.vercel.app/growreview"});
document.getElementById("discover").onclick=()=>chrome.tabs.create({url:"https://gmbspys.vercel.app/discover"});
