document.addEventListener("DOMContentLoaded", function() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');
    const header = document.querySelector('.hero');
    const footer = document.querySelector('.site-footer');
    const searchInput = document.getElementById('search-input');
    const categoryFiltersContainer = document.getElementById('category-filters');

    let allMenuItems = [];

    function animatePageLoad() {
        if (header) header.classList.add('animate-header-slide-down');
        if (footer) setTimeout(() => footer.classList.add('animate-footer-slide-up'), 200);
    }

    function animateMenuItems(items) {
        const menuGrid = document.getElementById('menu-items');
        const gridCenter = menuGrid.getBoundingClientRect().left + menuGrid.offsetWidth / 2;
        let delay = 0;

        items.forEach(item => {
            item.className = 'menu-item';
            item.style.animationDelay = `${delay}s`;
            if (window.innerWidth <= 768) {
                item.classList.add('animate-slide-up');
            } else {
                const itemCenter = item.getBoundingClientRect().left + item.offsetWidth / 2;
                item.classList.add(itemCenter < gridCenter ? 'animate-slide-left' : 'animate-slide-right');
            }
            delay += 0.1;
        });
    }

    function renderFilteredItems(items) {
        const menuGrid = document.getElementById('menu-items');
        menuGrid.innerHTML = '';

        if (items.length === 0) {
            menuGrid.innerHTML = '<p class="menu-item-title" style="text-align: center; grid-column: 1 / -1; opacity: 1;">No items match your filter.</p>';
            return;
        }

        let menuHtml = '';
        items.forEach(item => {
            menuHtml += `
                <div class="menu-item">
                    <img src="${item.image}" class="menu-item-img" alt="${item.name}">
                    <div class="menu-item-title">${item.name}</div>
                    <div class="menu-item-desc">${item.description}</div>
                    <div class="menu-item-price">$${item.price}</div>
                </div>
            `;
        });
        menuGrid.innerHTML = menuHtml;
        setTimeout(() => animateMenuItems(menuGrid.querySelectorAll('.menu-item')), 10);
    }

    function applyFilters() {
        const searchTerm = searchInput.value.toLowerCase();
        const activeButton = categoryFiltersContainer.querySelector('.filter-btn.active');
        // Handle case where no button is active yet
        const selectedCategory = activeButton ? activeButton.dataset.category : 'all';

        const filteredItems = allMenuItems.filter(item => {
            const matchesCategory = selectedCategory === 'all' || (item.category && item.category === selectedCategory);
            const matchesSearch = item.name.toLowerCase().includes(searchTerm) || item.description.toLowerCase().includes(searchTerm);
            return matchesCategory && matchesSearch;
        });

        renderFilteredItems(filteredItems);
    }

    function populateCategoryButtons() {
        if (allMenuItems.length === 0) return;
        const categories = ['all', ...new Set(allMenuItems.map(item => item.category).filter(Boolean).sort())];
        
        categoryFiltersContainer.innerHTML = '';

        categories.forEach(category => {
            const button = document.createElement('button');
            button.className = 'filter-btn';
            button.dataset.category = category;
            button.textContent = category.charAt(0).toUpperCase() + category.slice(1);

            if (category === 'all') {
                button.classList.add('active');
            }

            button.addEventListener('click', () => {
                const currentActive = categoryFiltersContainer.querySelector('.active');
                if(currentActive) currentActive.classList.remove('active');
                button.classList.add('active');
                applyFilters();
            });
            categoryFiltersContainer.appendChild(button);
        });
    }

    async function initializeMenu() {
        const menuGrid = document.getElementById('menu-items');
        menuGrid.innerHTML = '<h2>Loading Menu...</h2>';
        
        allMenuItems = await fetchMenuItems();
        populateCategoryButtons();
        applyFilters();
        
        searchInput.removeEventListener('input', applyFilters);
        searchInput.addEventListener('input', applyFilters);
    }

    function triggerContentAnimations(section) {
        const animatedElements = section.querySelectorAll('[data-animation]');
        animatedElements.forEach(el => el.className = el.className.replace(/animate-.* ?/g, ''));
        
        setTimeout(() => {
            let delay = 0;
            animatedElements.forEach(el => {
                const animationType = el.getAttribute('data-animation');
                el.style.animationDelay = `${delay}s`;
                el.classList.add(`animate-${animationType}`);
                delay += 0.15;
            });
        }, 50);
    }

    function showSection(sectionId, isInitialLoad = false) {
        sections.forEach(section => section.style.display = 'none');
        
        const sectionToShow = document.getElementById(sectionId);
        if (sectionToShow) {
            sectionToShow.style.display = 'block';

            if (sectionId === 'start-menu') {
                setTimeout(() => triggerContentAnimations(sectionToShow), isInitialLoad ? 400 : 50);
            } else if (sectionId === 'main-menu') {
                sectionToShow.classList.remove('animate-slide-left', 'animate-slide-right');
                setTimeout(() => {
                    sectionToShow.classList.add('animate-slide-right');
                    triggerContentAnimations(sectionToShow);
                }, 50);
                initializeMenu();
            }
        }
    }

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            const targetId = this.getAttribute('href').replace('#', '');
            showSection(targetId);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });

    const viewMenuBtn = document.getElementById('view-menu');
    if (viewMenuBtn) {
        viewMenuBtn.addEventListener('click', function() {
            navLinks.forEach(l => l.classList.remove('active'));
            const menuLink = document.getElementById('main-menu-link');
            if (menuLink) menuLink.classList.add('active');
            
            showSection('main-menu');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    animatePageLoad();
    showSection('start-menu', true);
});
