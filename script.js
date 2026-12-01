
document.addEventListener("DOMContentLoaded", () => {
    // Cuộn đến mục khi nhấn menu
    document.querySelectorAll('.navbar nav a').forEach(link => {
        link.addEventListener('click', () => {
            document.querySelectorAll('.navbar nav a').forEach(item => {
                item.classList.remove('active');
            });

            link.classList.add('active');
        });
    });

    // Hiệu ứng xuất hiện khi cuộn trang
    const cards = document.querySelectorAll('.game-card');

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
            }
        });
    }, {
        threshold: 0.15
    });

    cards.forEach(card => observer.observe(card));
});
