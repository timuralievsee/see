// ==========================================================================
// ДЕПО — МУЗЕЙ КОМПЬЮТЕРНОЙ ТЕХНИКИ
// Логика веб-приложения (Интерактив, онлайн-касса, анимации)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. ПОЛНОЭКРАННОЕ МОБИЛЬНОЕ МЕНЮ
  // ==========================================
  const hamburger = document.getElementById('hamburger');
  const mobileMenuOverlay = document.getElementById('mobile-menu');

  if (hamburger && mobileMenuOverlay) {
    // Функция закрытия меню
    const closeMenu = () => {
      mobileMenuOverlay.classList.remove('open');
      document.body.style.overflow = '';
      hamburger.querySelectorAll('span').forEach(s => {
        s.style.transform = '';
        s.style.opacity = '';
        s.style.backgroundColor = '';
      });
      hamburger.setAttribute('aria-expanded', 'false');
    };

    // Функция открытия меню
    const openMenu = () => {
      mobileMenuOverlay.classList.add('open');
      document.body.style.overflow = 'hidden';
      const spans = hamburger.querySelectorAll('span');
      spans[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      hamburger.setAttribute('aria-expanded', 'true');
    };

    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenuOverlay.classList.contains('open');
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Закрываем оверлей при переходе по ссылке
    mobileMenuOverlay.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });
  }

  // Подсвечиваем текущую активную страницу в меню
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });


  // ==========================================
  // 2. ИНТЕРАКТИВНЫЕ СЧЕТЧИКИ (METRICS)
  // ==========================================
  function animateCounter(el, target, duration = 1500) {
    let start = null;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      // Плавное торможение (ease out cubic)
      const ease = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(ease * target);
      
      el.textContent = value.toLocaleString('ru-RU');
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString('ru-RU') + (el.dataset.suffix || '');
      }
    };
    window.requestAnimationFrame(step);
  }

  const counterEls = document.querySelectorAll('[data-counter]');
  if (counterEls.length > 0) {
    const observerOptions = {
      threshold: 0.2,
      rootMargin: '0px 0px -50px 0px'
    };

    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const targetVal = parseInt(el.getAttribute('data-counter'), 10);
          animateCounter(el, targetVal);
          counterObserver.unobserve(el);
        }
      });
    }, observerOptions);

    counterEls.forEach(el => counterObserver.observe(el));
  }


  // ==========================================
  // 3. ФИЛЬТРАЦИЯ ЭКСПОНАТОВ (collection.html)
  // ==========================================
  const filterButtons = document.querySelectorAll('.filter-btn');
  const exhibitCards = document.querySelectorAll('.exhibit-card');

  if (filterButtons.length > 0 && exhibitCards.length > 0) {
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        // Убираем active у всех кнопок
        filterButtons.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        const filterValue = btn.getAttribute('data-filter');

        exhibitCards.forEach(card => {
          const category = card.getAttribute('data-category');
          
          if (filterValue === 'all' || category === filterValue) {
            card.style.display = 'block';
            setTimeout(() => {
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            }, 10);
          } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(10px)';
            card.style.display = 'none';
          }
        });
      });
    });
  }


  // ==========================================
  // 4. ОНЛАЙН-КАССА И ГЕНЕРАТОР БИЛЕТОВ (tickets.html)
  // ==========================================
  const bookingForm = document.getElementById('booking-form');
  
  if (bookingForm) {
    const ticketTypeSelect = document.getElementById('ticket-type');
    const ticketQtyInput = document.getElementById('ticket-qty');
    const totalPriceVal = document.getElementById('total-price-val');
    
    // Цены билетов
    const prices = {
      adult: 400,
      student: 250,
      child: 150,
      family: 1000,
      vip: 1200
    };

    const typeNames = {
      adult: 'Взрослый билет',
      student: 'Студенческий билет',
      child: 'Детский билет',
      family: 'Семейный билет (2+2)',
      vip: 'VIP-экскурсия'
    };

    // Функция обновления стоимости
    function updateTotalPrice() {
      const type = ticketTypeSelect.value;
      const qty = parseInt(ticketQtyInput.value, 10) || 1;
      const price = prices[type] || 400;
      const total = price * qty;
      totalPriceVal.textContent = total.toLocaleString('ru-RU') + ' ₽';
    }

    ticketTypeSelect.addEventListener('change', updateTotalPrice);
    ticketQtyInput.addEventListener('input', updateTotalPrice);
    ticketQtyInput.addEventListener('change', () => {
      if (parseInt(ticketQtyInput.value, 10) < 1) ticketQtyInput.value = 1;
      if (parseInt(ticketQtyInput.value, 10) > 30) ticketQtyInput.value = 30;
      updateTotalPrice();
    });

    // Обработка отправки формы
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('visitor-name').value;
      const email = document.getElementById('visitor-email').value;
      const dateVal = document.getElementById('visit-date').value;
      const type = ticketTypeSelect.value;
      const qty = parseInt(ticketQtyInput.value, 10);
      const price = prices[type];
      const total = price * qty;

      // Генерируем случайный номер билета
      const ticketNum = 'DEP-' + Math.floor(100000 + Math.random() * 900000);

      // Форматируем дату
      const formattedDate = new Date(dateVal).toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      // Генерируем SVG Билет
      generateTicketSVG({
        ticketNum,
        name,
        email,
        dateStr: formattedDate,
        typeName: typeNames[type],
        qty,
        totalStr: total.toLocaleString('ru-RU') + ' ₽'
      });

      // Показываем блок с результатом
      document.getElementById('booking-form-box').style.display = 'none';
      document.getElementById('booking-success-box').style.display = 'block';
    });
  }

  // Генератор SVG билета
  function generateTicketSVG(data) {
    const container = document.getElementById('ticket-visual-container');
    if (!container) return;

    // Генерируем полосы штрихкода на основе номера билета
    let barcodeLines = '';
    let xOffset = 30;
    const barcodeSeed = data.ticketNum.replace(/\D/g, '') + '910283'; // числовые символы для генерации
    for (let i = 0; i < barcodeSeed.length * 2; i++) {
      const width = (parseInt(barcodeSeed[i % barcodeSeed.length]) % 3) + 1; // 1, 2 или 3 пикселя шириной
      const gap = (parseInt(barcodeSeed[(i + 1) % barcodeSeed.length]) % 3) + 1;
      barcodeLines += `<rect x="${xOffset}" y="360" width="${width * 1.5}" height="45" fill="#090d16" />`;
      xOffset += (width * 1.5) + (gap * 1.5);
    }

    const svgMarkup = `
      <svg id="printed-ticket" class="ticket-svg" viewBox="0 0 400 480" xmlns="http://www.w3.org/2000/svg">
        <!-- Внешний контур чертежного билета -->
        <rect x="10" y="10" width="380" height="460" fill="#ffffff" stroke="#e2e8f0" stroke-width="1"/>
        <rect x="15" y="15" width="370" height="450" fill="none" stroke="#0044ff" stroke-width="1.5"/>
        
        <!-- Верхняя техническая плашка -->
        <rect x="15" y="15" width="370" height="50" fill="#eff6ff" stroke="#0044ff" stroke-width="1.5" />
        <text x="30" y="47" font-family="'Space Mono', monospace" font-size="12" font-weight="bold" fill="#0044ff">MUSEUM DEPO / TICKET OFFICE</text>
        <text x="370" y="47" font-family="'Space Mono', monospace" font-size="10" fill="#0044ff" text-anchor="end">SYS.V2.0</text>
        
        <!-- Логотип Депо -->
        <rect x="30" y="90" width="36" height="36" fill="none" stroke="#090d16" stroke-width="2"/>
        <text x="48" y="114" font-family="'Plus Jakarta Sans', sans-serif" font-size="16" font-weight="900" fill="#090d16" text-anchor="middle">D</text>
        <text x="80" y="114" font-family="'Plus Jakarta Sans', sans-serif" font-size="20" font-weight="800" fill="#090d16" letter-spacing="1">ДЕПО</text>
        
        <!-- Метка концепта -->
        <text x="370" y="105" font-family="'Space Mono', monospace" font-size="8" fill="#94a3b8" text-anchor="end">SUBJECT: DIGITAL LOCOMOTIVE</text>
        <text x="370" y="117" font-family="'Space Mono', monospace" font-size="8" fill="#94a3b8" text-anchor="end">CITY: ASTRAKHAN, RU</text>
        
        <line x1="30" y1="145" x2="370" y2="145" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="4 4" />
        
        <!-- Детали билета -->
        <!-- Номер билета -->
        <text x="30" y="180" font-family="'Space Mono', monospace" font-size="10" fill="#475569">НОМЕР БИЛЕТА / TICKET NO.</text>
        <text x="30" y="200" font-family="'Space Mono', monospace" font-size="15" font-weight="bold" fill="#0044ff">${data.ticketNum}</text>
        
        <!-- Дата -->
        <text x="30" y="235" font-family="'Space Mono', monospace" font-size="10" fill="#475569">ДАТА ПОСЕЩЕНИЯ / DATE</text>
        <text x="30" y="255" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="700" fill="#090d16">${data.dateStr}</text>
        
        <!-- Посетитель -->
        <text x="30" y="290" font-family="'Space Mono', monospace" font-size="10" fill="#475569">ПОСЕТИТЕЛЬ / VISITOR</text>
        <text x="30" y="310" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="700" fill="#090d16">${data.name}</text>
        
        <!-- Тип билета на правой стороне -->
        <rect x="230" y="165" width="140" height="95" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <text x="300" y="185" font-family="'Space Mono', monospace" font-size="9" fill="#475569" text-anchor="middle">ТИП / CATEGORY</text>
        <text x="300" y="205" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="800" fill="#090d16" text-anchor="middle">${data.typeName}</text>
        <text x="300" y="228" font-family="'Space Mono', monospace" font-size="8" fill="#94a3b8" text-anchor="middle">КОЛ-ВО / QTY: ${data.qty} шт.</text>
        <text x="300" y="248" font-family="'Space Mono', monospace" font-size="13" font-weight="bold" fill="#0044ff" text-anchor="middle">${data.totalStr}</text>
        
        <line x1="30" y1="340" x2="370" y2="340" stroke="#0044ff" stroke-width="1" stroke-dasharray="2 2" />
        
        <!-- Штрихкод (Barcode) -->
        ${barcodeLines}
        
        <text x="200" y="423" font-family="'Space Mono', monospace" font-size="9" fill="#090d16" text-anchor="middle" letter-spacing="3">${data.ticketNum}</text>
        
        <!-- Нижняя технологическая рамка -->
        <line x1="15" y1="440" x2="385" y2="440" stroke="#0044ff" stroke-width="1" />
        <text x="30" y="455" font-family="'Space Mono', monospace" font-size="8" fill="#94a3b8">ПРЕДЪЯВИТЕ НА ВХОДЕ В МУЗЕЙ ДЕПО</text>
        <text x="370" y="455" font-family="'Space Mono', monospace" font-size="8" fill="#94a3b8" text-anchor="end">POWERED BY MUSEUM.DEPO</text>
      </svg>
    `;

    container.innerHTML = svgMarkup;
  }

  // Печать билета
  const printBtn = document.getElementById('print-ticket-btn');
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      const printContents = document.getElementById('ticket-visual-container').innerHTML;
      if (!printContents || printContents.includes('ЗАПОЛНИТЕ ФОРМУ')) {
        alert('Пожалуйста, сначала заполните форму покупки билета.');
        return;
      }
      
      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <html>
          <head>
            <title>Печать билета — ДЕПО</title>
            <style>
              body {
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
                margin: 0;
                font-family: sans-serif;
              }
              .printed-ticket {
                width: 100%;
                max-width: 500px;
                height: auto;
              }
            </style>
          </head>
          <body>
            ${printContents}
            <script>
              window.onload = function() {
                window.print();
                window.close();
              }
            <\/script>
          </body>
        </html>
      `);
      printWindow.document.close();
    });
  }

  // Скачивание SVG билета
  const downloadBtn = document.getElementById('download-ticket-btn');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      const svgElement = document.getElementById('printed-ticket');
      if (!svgElement) {
        alert('Пожалуйста, сначала заполните форму покупки билета.');
        return;
      }

      const serializer = new XMLSerializer();
      let source = serializer.serializeToString(svgElement);

      if (!source.match(/^<svg[^>]+xmlns="http\\:\\/\\/www\\.w3\\.org\\/2000\\/svg"/)) {
        source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      if (!source.match(/^<svg[^>]+"http\\:\\/\\/www\\.w3\\.org\\/1999\\/xlink"/)) {
        source = source.replace(/^<svg/, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
      }

      source = '<?xml version="1.0" encoding="utf-8"?>\n' + source;
      const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
      
      const downloadLink = document.createElement("a");
      downloadLink.href = url;
      downloadLink.download = "depo_ticket_" + Date.now() + ".svg";
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    });
  }

  // Сброс формы и возврат
  const resetBtn = document.getElementById('booking-reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (bookingForm) bookingForm.reset();
      document.getElementById('booking-success-box').style.display = 'none';
      document.getElementById('booking-form-box').style.display = 'block';
      
      // Возвращаем дефолтную заглушку билета
      const container = document.getElementById('ticket-visual-container');
      if (container) {
        container.innerHTML = `
          <svg class="ticket-svg" viewBox="0 0 400 480" xmlns="http://www.w3.org/2000/svg">
            <rect x="10" y="10" width="380" height="460" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="4 4"/>
            <text x="200" y="230" font-family="'Space Mono', monospace" font-size="11" fill="#94a3b8" text-anchor="middle">ЗАПОЛНИТЕ ФОРМУ ЗАКАЗА</text>
            <text x="200" y="250" font-family="'Space Mono', monospace" font-size="9" fill="#94a3b8" text-anchor="middle">ДЛЯ СБОРКИ ВЕКТОРНОГО БИЛЕТА</text>
          </svg>
        `;
      }
    });
  }

});
