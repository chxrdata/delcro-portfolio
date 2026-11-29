async function readJSON(filePath) {
    try {
        const response = await fetch(filePath)

        if (!response.ok) {
            throw new Error(`Failed to load file: ${response.status}`)
        }

        const jsonData = await response.json()
        return jsonData
    } catch (error) {
        console.error('Error reading JSON file:', error)
        throw error
    }
};

const rsLinksContainer = document.getElementById('resource-link-container')

readJSON('assets/resources.json')
    .then(data => {

        const sortedlist = data.toSorted((a, b) => a.name.localeCompare(b.name));

        for (resource of sortedlist) {

            const rsName = document.createElement('div');
            rsName.innerText = resource.name;
            rsName.classList.add('rs-name');

            const rsKind = document.createElement('div');
            rsKind.innerText = resource.kind;
            rsKind.classList.add('rs-kind');

            const rsBlurb = document.createElement('div');
            rsBlurb.innerText = resource.blurb;
            rsBlurb.classList.add('rs-blurb');

            const rsContainer = document.createElement('a');
            rsContainer.href = resource.link;
            rsContainer.target = '_blank';
            rsContainer.classList.add('rs-container');
            rsContainer.append(rsName, rsKind, rsBlurb)
            rsLinksContainer.appendChild(rsContainer);
        }
    })