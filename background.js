chrome.action.onClicked.addListener(async (tab) => {
    try {
        await chrome.scripting.executeScript({
            target: {
                tabId: tab.id
            },
            files: ['rain.js']
        });
    } catch (error) {
        console.error(error);
    }
});
