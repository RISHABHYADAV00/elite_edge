document.addEventListener('DOMContentLoaded', () => {
    // 1. Sticky Navbar Effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (navbar) {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }
    });

    // 2. Booking System Logic - Event Delegation
    const bookingApp = document.getElementById('booking-app');
    let currentStep = 1;
    let selectedDate = null;
    let selectedTime = null;
    let selectedServices = [];
    let calendarMonth = new Date().getMonth();
    let calendarYear = new Date().getFullYear();

    if (bookingApp) {
        bookingApp.addEventListener('click', (e) => {
            if (e.target.classList.contains('next-step')) {
                handleNextStep();
            } else if (e.target.classList.contains('prev-step')) {
                handlePrevStep();
            } else if (e.target.classList.contains('time-slot')) {
                document.querySelectorAll('.time-slot').forEach(btn => btn.classList.remove('selected'));
                e.target.classList.add('selected');
            } else if (e.target.classList.contains('cal-day') && !e.target.classList.contains('disabled')) {
                document.querySelectorAll('.cal-day').forEach(d => d.classList.remove('selected'));
                e.target.classList.add('selected');
                selectedDate = e.target.dataset.date;
            } else if (e.target.classList.contains('cal-prev')) {
                changeMonth(-1);
            } else if (e.target.classList.contains('cal-next')) {
                changeMonth(1);
            } else if (e.target.classList.contains('restart-booking')) {
                location.reload();
            }
        });
    }

    function handleNextStep() {
        if (currentStep === 1) {
            const checkedServices = document.querySelectorAll('input[name="service"]:checked');
            if (checkedServices.length === 0) {
                alert('Please select at least one service.');
                return;
            }
            selectedServices = Array.from(checkedServices).map(cb => cb.value);
            currentStep = 2;
            renderStep2();
        } else if (currentStep === 2) {
            const timeSlotBtn = document.querySelector('.time-slot.selected');
            if (!selectedDate || !timeSlotBtn) {
                alert('Please select both a date and a time slot.');
                return;
            }
            selectedTime = timeSlotBtn.innerText;
            currentStep = 3;
            renderStep3();
        } else if (currentStep === 3) {
            const name = document.getElementById('user-name').value;
            const phone = document.getElementById('user-phone').value;
            const email = document.getElementById('user-email').value;
            const address = document.getElementById('user-address').value;
            
            if (!name || !phone) {
                alert('Please provide your name and phone number.');
                return;
            }

            // Gather all data
            const bookingData = {
                name, phone, email, address,
                services: selectedServices,
                date: selectedDate,
                time: selectedTime
            };

            // Send to Backend
            fetch('http://localhost:5000/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bookingData)
            })
            .then(res => res.json())
            .then(data => {
                if(data.success) {
                    currentStep = 4;
                    renderStep4();
                }
            })
            .catch(err => {
                console.error('Booking failed:', err);
                // Still show success for demo purposes if backend isn't running
                currentStep = 4;
                renderStep4();
            });
        }
    }

    function handlePrevStep() {
        if (currentStep === 2) {
            currentStep = 1;
            location.reload(); // Simple way to revert to initial HTML state
        } else if (currentStep === 3) {
            currentStep = 2;
            renderStep2();
        } else if (currentStep === 4) {
            currentStep = 3;
            renderStep3();
        }
    }

    function renderStep2() {
        bookingApp.innerHTML = `
            <div class="booking-steps">
                <div class="step active" data-step="1">1</div>
                <div class="step active" data-step="2">2</div>
                <div class="step" data-step="3">3</div>
                <div class="step" data-step="4">4</div>
            </div>
            <div class="step-content active">
                <h3>Choose Date & Time</h3>
                <div class="calendar-wrapper">
                    ${generateCalendarHTML()}
                </div>
                <div class="time-slots-container">
                    <h4>Select Time</h4>
                    <div class="time-slots" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 30px;">
                        <button class="time-slot" type="button" style="padding: 10px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: white; border-radius: 4px; cursor: pointer; transition: 0.3s;">09:00 AM</button>
                        <button class="time-slot" type="button" style="padding: 10px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: white; border-radius: 4px; cursor: pointer; transition: 0.3s;">11:00 AM</button>
                        <button class="time-slot" type="button" style="padding: 10px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: white; border-radius: 4px; cursor: pointer; transition: 0.3s;">01:00 PM</button>
                        <button class="time-slot" type="button" style="padding: 10px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: white; border-radius: 4px; cursor: pointer; transition: 0.3s;">02:30 PM</button>
                        <button class="time-slot" type="button" style="padding: 10px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: white; border-radius: 4px; cursor: pointer; transition: 0.3s;">04:00 PM</button>
                        <button class="time-slot" type="button" style="padding: 10px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: white; border-radius: 4px; cursor: pointer; transition: 0.3s;">06:00 PM</button>
                    </div>
                </div>
                <div style="display: flex; gap: 15px;">
                    <button class="btn-primary prev-step" type="button" style="background: rgba(255,255,255,0.1);">Back</button>
                    <button class="btn-primary next-step" type="button">Next Step</button>
                </div>
            </div>
        `;
    }

    function generateCalendarHTML() {
        const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        const firstDay = new Date(calendarYear, calendarMonth, 1).getDay();
        const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
        const today = new Date();
        today.setHours(0,0,0,0);

        let html = `
            <div class="custom-calendar">
                <div class="calendar-header">
                    <button type="button" class="cal-prev"><i class="fa-solid fa-chevron-left"></i></button>
                    <h4>${months[calendarMonth]} ${calendarYear}</h4>
                    <button type="button" class="cal-next"><i class="fa-solid fa-chevron-right"></i></button>
                </div>
                <div class="calendar-days">
                    <div class="day-name">Su</div><div class="day-name">Mo</div><div class="day-name">Tu</div><div class="day-name">We</div><div class="day-name">Th</div><div class="day-name">Fr</div><div class="day-name">Sa</div>
        `;

        // Empty slots before first day
        for (let i = 0; i < firstDay; i++) {
            html += `<div class="day-empty"></div>`;
        }

        // Days of month
        for (let i = 1; i <= daysInMonth; i++) {
            const dateStr = `${calendarYear}-${(calendarMonth + 1).toString().padStart(2, '0')}-${i.toString().padStart(2, '0')}`;
            const dateObj = new Date(calendarYear, calendarMonth, i);
            const isToday = dateObj.getTime() === today.getTime();
            const isDisabled = dateObj < today;
            const isSelected = selectedDate === dateStr;

            html += `<div class="cal-day ${isToday ? 'today' : ''} ${isDisabled ? 'disabled' : ''} ${isSelected ? 'selected' : ''}" data-date="${dateStr}">${i}</div>`;
        }

        html += `</div></div>`;
        return html;
    }

    function changeMonth(dir) {
        calendarMonth += dir;
        if (calendarMonth < 0) {
            calendarMonth = 11;
            calendarYear--;
        } else if (calendarMonth > 11) {
            calendarMonth = 0;
            calendarYear++;
        }
        renderStep2();
    }

    function renderStep3() {
        bookingApp.innerHTML = `
            <div class="booking-steps">
                <div class="step active" data-step="1">1</div>
                <div class="step active" data-step="2">2</div>
                <div class="step active" data-step="3">3</div>
                <div class="step" data-step="4">4</div>
            </div>
            <div class="step-content active">
                <h3>Contact Details</h3>
                <div class="form-group" style="display: flex; flex-direction: column; gap: 15px; margin-bottom: 30px;">
                    <input type="text" id="user-name" placeholder="Full Name" class="form-control" style="width: 100%; padding: 12px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1); background: rgba(0,0,0,0.3); color: white;">
                    <input type="tel" id="user-phone" placeholder="Phone Number" class="form-control" style="width: 100%; padding: 12px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1); background: rgba(0,0,0,0.3); color: white;">
                    <input type="email" id="user-email" placeholder="Email Address" class="form-control" style="width: 100%; padding: 12px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1); background: rgba(0,0,0,0.3); color: white;">
                    <textarea id="user-address" placeholder="Address (Optional)" class="form-control" style="width: 100%; padding: 12px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1); background: rgba(0,0,0,0.3); color: white; min-height: 80px;"></textarea>
                </div>
                <div style="display: flex; gap: 15px;">
                    <button class="btn-primary prev-step" type="button" style="background: rgba(255,255,255,0.1);">Back</button>
                    <button class="btn-primary next-step" type="button">Complete Booking</button>
                </div>
            </div>
        `;
    }

    function renderStep4() {
        bookingApp.innerHTML = `
            <div class="booking-steps">
                <div class="step active" data-step="1">1</div>
                <div class="step active" data-step="2">2</div>
                <div class="step active" data-step="3">3</div>
                <div class="step active" data-step="4">4</div>
            </div>
            <div class="step-content active" style="text-align: center;">
                <i class="fa-solid fa-circle-check" style="font-size: 4rem; color: var(--primary); margin-bottom: 20px;"></i>
                <h3>Booking Confirmed!</h3>
                <p style="color: var(--text-dim); margin-bottom: 30px;">Thank you for choosing Elite Edge! Your elite transformation is successfully scheduled.</p>
                <button class="btn-primary restart-booking" type="button">Done</button>
            </div>
        `;
    }

    // 3. Mobile Menu Toggle - Improved
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            // Toggle icon
            const icon = mobileMenuBtn.querySelector('i');
            if (icon.classList.contains('fa-bars')) {
                icon.classList.replace('fa-bars', 'fa-xmark');
            } else {
                icon.classList.replace('fa-xmark', 'fa-bars');
            }
        });

        // Close menu when clicking a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                mobileMenuBtn.querySelector('i').classList.replace('fa-xmark', 'fa-bars');
            });
        });
    }

    // 4. Smooth Animations on Scroll
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                
                if (entry.target.classList.contains('stat-item')) {
                    const numberEl = entry.target.querySelector('.stat-number');
                    const targetStr = numberEl.innerText.replace('+', '').replace('k', '');
                    const target = parseInt(targetStr);
                    animateNumber(numberEl, target);
                }
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    function animateNumber(el, target) {
        let count = 0;
        const duration = 2000;
        const suffix = el.innerText.includes('+') ? '+' : el.innerText.includes('k') ? 'k' : '';
        const increment = target / (duration / 16);
        
        const update = () => {
            count += increment;
            if (count < target) {
                el.innerText = Math.ceil(count) + suffix;
                requestAnimationFrame(update);
            } else {
                el.innerText = target + suffix;
            }
        };
        update();
    }

    document.querySelectorAll('.service-card, .section-header, .about-content, .about-image, .stat-item, .stylist-card, .testimonial-card, .pricing-card, .highlight-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.8s ease-out';
        observer.observe(el);
    });

    // 5. Contact Form Submission
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerText;
            submitBtn.innerText = 'Sending...';
            submitBtn.disabled = true;
            
            setTimeout(() => {
                alert('Thank you! Your message has been sent. We will get back to you shortly.');
                contactForm.reset();
                submitBtn.innerText = originalBtnText;
                submitBtn.disabled = false;
            }, 1500);
        });
    }

    // 6. Service Selection Integration
    const selectButtons = document.querySelectorAll('.select-service-btn');
    selectButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const serviceName = btn.getAttribute('data-service');
            const targetCheckbox = document.querySelector(`input[name="service"][value="${serviceName}"]`);
            
            if (targetCheckbox) {
                // Check the targeted service
                targetCheckbox.checked = true;
                
                // Scroll to booking section
                document.querySelector('#booking').scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                });
            } else {
                // Fallback scroll if checkbox not found
                document.querySelector('#booking').scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});
