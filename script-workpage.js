async function readWorkJSON(filePath) {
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

let workArrLink = '/assets/work.json';

console.log(localStorage.getItem("application"));
if (localStorage.getItem("application") !== null && localStorage.getItem("application") !== '') {
    workArrLink = `/applications/gensler/work-${localStorage.getItem("application")}.json`;
}

readWorkJSON(workArrLink)
    .then(data => {

        // find work
        const internalId = document.getElementById("internal-id").textContent
        const work = data.find((work) => work.id === internalId);

        // record page as visited
        let visitedPagesArr

        if (localStorage.getItem("visitedPages")) {
            visitedPagesArr = localStorage.getItem("visitedPages").split(",");
        } else {
            visitedPagesArr = [];
        }

        if (!visitedPagesArr.includes(work.id)) {
            visitedPagesArr.push(work.id)
        }

        localStorage.setItem("visitedPages", visitedPagesArr.join(","))

        // set up header
        document.getElementById("intro-head").innerText = work.name;
        document.getElementById("intro-head-mobile").innerText = work.name;
        document.getElementById("intro-subhead").innerText = work.kind;
        document.getElementById("intro-subhead-mobile").innerText = work.kind;

        const introTags = document.getElementById("intro-tags");
        const introTagsMobile = document.getElementById("intro-tags-mobile");
        for (const tag of work.tags) {
            if (tag !== "all" && tag !== "selected") {
                const tagEl = document.createElement('a');
                tagEl.classList.add(`${tag}-highlight`);
                if (localStorage.getItem("application") === null) { // only make tag clicks work if not part of application
                    tagEl.href = 'index.html';
                }
                tagEl.innerText = tag;

                introTags.appendChild(tagEl.cloneNode(true));

                introTagsMobile.appendChild(tagEl);
            }
        }

        if (localStorage.getItem("application") === null) { // only make tag clicks work if not part of application
            introTags.addEventListener('click', (e) => {
                localStorage.setItem('pastIntro', 'true');
                localStorage.setItem('currentType', e.target.innerText);
            })
            introTagsMobile.addEventListener('click', (e) => {
                localStorage.setItem('pastIntro', 'true');
                localStorage.setItem('currentType', e.target.innerText);
            })
        }

        // set up large images
        const galleryImages = document.getElementById("work-gallery");
        for (const link of work["img-arr-lg"]) {

            if ((link.slice(link.lastIndexOf(".") + 1)) !== "mp4" && (link.slice(link.lastIndexOf(".") + 1)) !== "mov") {
                const img = document.createElement('img');
                img.src = link;
                galleryImages.appendChild(img);
            } else {
                const videoContainer = document.createElement("div");
                videoContainer.style.position = "relative";

                const video = document.createElement("video");
                video.autoplay = true;
                video.loop = true;
                video.muted = true;
                video.defaultMuted = true;
                video.playsInline = true;
                video.src = link;
                videoContainer.appendChild(video);

                if (work.id === 'lnt' || work.id === 'wont-judge') { // only add audio controls for videos with audio, which is only lnt currently 
                    const volumeBtn = document.createElement("div");
                    volumeBtn.style.backgroundImage = 'url(assets/icons/vol-mute.svg)';
                    if (work.id === 'lnt') {
                        volumeBtn.style.filter = 'invert(100%)';
                    }
                    volumeBtn.classList.add("volume-btn");

                    volumeBtn.addEventListener('click', () => {
                        if (video.muted === true) {
                            video.muted = false
                            volumeBtn.style.backgroundImage = 'url(assets/icons/vol-unmute.svg)';
                        } else if (video.muted === false) {
                            video.muted = true
                            volumeBtn.style.backgroundImage = 'url(assets/icons/vol-mute.svg)';
                        }
                    })

                    videoContainer.appendChild(volumeBtn);
                }

                galleryImages.appendChild(videoContainer);
            }

        }

        // DESKTOP ONLY

        // set up small images 
        const introImages = document.getElementById("intro-images");
        for (const link of work["img-arr-sm"]) {

            if (link.includes("https")) {
                const iframe = document.createElement("iframe");
                iframe.src = link;
                introImages.appendChild(iframe);
            } else if ((link.slice(link.lastIndexOf(".") + 1)) === "webp" || (link.slice(link.lastIndexOf(".") + 1)) === "png" || (link.slice(link.lastIndexOf(".") + 1)) === "jpg" || (link.slice(link.lastIndexOf(".") + 1)) === "gif") {
                const img = document.createElement('img');
                img.src = link;
                introImages.appendChild(img);
            } else if ((link.slice(link.lastIndexOf(".") + 1)) === "mp4" || (link.slice(link.lastIndexOf(".") + 1)) === "mov") {
                const video = document.createElement("video");
                video.autoplay = true;
                video.loop = true;
                video.muted = true;
                video.defaultMuted = true;
                video.playsInline = true;
                video.src = link;
                introImages.appendChild(video);
            };

        }

        // set up descriptions
        const introAbout = document.getElementById("intro-about-container");
        let scrollHandler = null;

        function setUpDescriptions() {

            if (scrollHandler) {
                window.removeEventListener('scroll', scrollHandler);
                scrollHandler = null;
            }

            if (isMobile === false) {

                introAbout.replaceChildren();

                if (introImages.clientHeight <= window.innerHeight) { // case for if everything fits in window

                    for (const descr of work["desc-arr"]) {
                        const p = document.createElement("p");
                        p.innerHTML = descr;
                        p.style.position = 'relative';
                        introAbout.appendChild(p);
                    }

                } else {

                    let i = 0
                    let n = 1

                    // add paragraphs
                    for (const descr of work["desc-arr"]) {
                        i++
                        const p = document.createElement("p");
                        p.innerHTML = descr;
                        if (i === 1) {
                            p.classList.add("visible-description");
                        } else {
                            p.classList.add("hidden-description");
                        }
                        p.id = `para-${i}`;
                        introAbout.appendChild(p);
                    }

                    // set paragraph container height to tallest paragraph
                    const lastP = document.getElementById(`para-${i}`)
                    introAbout.style.height = lastP.clientHeight + 'px';

                    // show paragraphs based on scroll
                    const introHeight = introImages.clientHeight - (window.innerHeight / 2); // subtract half of screen height to ensure last paragraph gets seen
                    const increment = introHeight / i;
                    const ranges = [];
                    while (n <= i) { // assign scroll height ranges to description paragraphs
                        ranges.push({
                            "num": n,
                            "range": [(increment * (n - 1)), (increment * n)]
                        })
                        n++
                    }

                    let currentP = document.getElementById('para-1');

                    document.getElementById("intro-about-container");

                    scrollHandler = () => {
                        const scrollTop = window.scrollY;

                        for (const item of ranges) {
                            if (scrollTop > item.range[0] && scrollTop <= item.range[1]) {
                                const newP = document.getElementById(`para-${item.num}`);
                                if (newP !== currentP) {
                                    currentP.classList.replace("visible-description", "hidden-description");
                                    newP.classList.replace("hidden-description", "visible-description");
                                    currentP = newP;
                                }
                            }
                        }
                    }

                    window.addEventListener('scroll', scrollHandler);

                }
            }
        }

        // checks if document info is loaded
        if (document.readyState === 'complete') {
            setUpDescriptions();
        } else {
            window.addEventListener('load', () => setUpDescriptions());
        }

        let timer;
        window.addEventListener('resize', () => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                setUpDescriptions();
            }, 50);

        })

        // MOBILE ONLY

        // alternate intro images and text

        const shortenedImgs = work["img-arr-sm"];
        const introInfo = document.getElementById("intro-info-mobile");
        let i = 0;
        for (const link of shortenedImgs) {
            i++
            if (i < work["desc-arr"].length) {
                const p = document.createElement("p");
                p.innerHTML = work["desc-arr"][i - 1];
                introInfo.appendChild(p);
            }

            if (link.includes("https")) {
                const iframe = document.createElement("iframe");
                iframe.src = link;
                introInfo.appendChild(iframe);
            } else if ((link.slice(link.lastIndexOf(".") + 1)) === "webp" || (link.slice(link.lastIndexOf(".") + 1)) === "png" || (link.slice(link.lastIndexOf(".") + 1)) === "jpg" || (link.slice(link.lastIndexOf(".") + 1)) === "gif") {
                const img = document.createElement('img');
                img.src = link;
                introInfo.appendChild(img);
            } else if ((link.slice(link.lastIndexOf(".") + 1)) === "mp4" || (link.slice(link.lastIndexOf(".") + 1)) === "mov") {
                const video = document.createElement("video");
                video.autoplay = true;
                video.loop = true;
                video.muted = true;
                video.defaultMuted = true;
                video.playsInline = true;
                video.src = link;
                introInfo.appendChild(video);
            }

        }
        if (i < work["desc-arr"].length) {
            while (i <= work["desc-arr"].length) {
                i++
                const p = document.createElement("p");
                p.textContent = work["desc-arr"][i - 1];
                introInfo.appendChild(p);
            }
        }

        // FOOTER

        // all work (not currently used)

        let workIndex = data.indexOf(work);
        const previousWork = data.at(workIndex - 1);
        if (workIndex + 1 === data.length) { // if last work, loop back
            workIndex = -1;
        }
        const nextWork = data.at(workIndex + 1);

        let worksOfType = data.filter((work) => work.tags.includes(localStorage.getItem('currentType')));
        let worksOfTypeIndex = worksOfType.indexOf(work);

        // selected type work

        // if current work is not the type of current work category, set selected type to current work's first tag
        // but only if not part of application

        if (localStorage.getItem("application") === null) {
            if (worksOfTypeIndex === -1) {
                localStorage.setItem('currentType', work.tags[0]);
                worksOfType = data.filter((work) => work.tags.includes(localStorage.getItem('currentType')));
                worksOfTypeIndex = worksOfType.indexOf(work);
            }
        }

        // if previous work goes negative, loop back
        const previousWorkofType = worksOfType.at(worksOfTypeIndex - 1);
        if (worksOfTypeIndex + 1 === worksOfType.length) { // if last work, loop back
            worksOfTypeIndex = -1;
        }
        const nextWorkofType = worksOfType.at(worksOfTypeIndex + 1);

        // set up html

        const footer = document.getElementById("footer");
        const footerBtns = document.createElement("div");
        footerBtns.id = "footer-btns"

        const leftBtnArrow = document.createElement('span');
        leftBtnArrow.innerText = '<';
        leftBtnArrow.classList.add('left-btn-arrow');

        const leftBtnHeader = document.createElement('span');
        if (localStorage.getItem('currentType') === 'all' || localStorage.getItem("application") !== null) {
            leftBtnHeader.innerText = 'Previous work';
        } else {
            leftBtnHeader.innerText = `Previous ${localStorage.getItem('currentType')} work`;
        };
        leftBtnHeader.classList.add('left-btn-header');

        const leftBtnLink = document.createElement('a');
        leftBtnLink.href = previousWorkofType.link;
        leftBtnLink.innerText = previousWorkofType.name;
        leftBtnLink.classList.add('left-btn-link');

        const leftBtn = document.createElement('div');
        leftBtn.classList.add("footer-btn-left");
        leftBtn.append(leftBtnArrow, leftBtnHeader, leftBtnLink);

        const rightBtnArrow = document.createElement('span');
        rightBtnArrow.innerText = '>';
        rightBtnArrow.classList.add('right-btn-arrow');

        const rightBtnHeader = document.createElement('span');
        if (localStorage.getItem('currentType') === 'all' || localStorage.getItem("application") !== null) {
            rightBtnHeader.innerText = 'Next work';
        } else {
            rightBtnHeader.innerText = `Next ${localStorage.getItem('currentType')} work`;
        };
        rightBtnHeader.classList.add('right-btn-header');

        const rightBtnLink = document.createElement('a');
        rightBtnLink.href = nextWorkofType.link;
        rightBtnLink.innerText = nextWorkofType.name;
        rightBtnLink.classList.add('right-btn-link');

        const rightBtn = document.createElement('div');
        rightBtn.classList.add("footer-btn-right");
        rightBtn.append(rightBtnHeader, rightBtnLink, rightBtnArrow);

        footerBtns.append(leftBtn, rightBtn);

        const footerInfo = document.createElement("div");
        footerInfo.id = "footer-info"

        const copyright = document.createElement("div");
        copyright.innerText = "© 2026 Del Cro Halter"
        const socialLinks = document.createElement("div");
        socialLinks.innerText = "del@delcro.co";
        footerInfo.append(copyright, socialLinks);

        footer.append(footerBtns, footerInfo);

        leftBtnLink.addEventListener('mouseenter', () => {
            leftBtnLink.style.textDecoration = 'underline';
        })
        leftBtnLink.addEventListener('mouseleave', () => {
            leftBtnLink.style.textDecoration = 'none';
        })

        rightBtnLink.addEventListener('mouseenter', () => {
            rightBtnLink.style.textDecoration = 'underline';
        })
        rightBtnLink.addEventListener('mouseleave', () => {
            rightBtnLink.style.textDecoration = 'none';
        })

    })