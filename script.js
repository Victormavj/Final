document.addEventListener("DOMContentLoaded", function () {
    const menuToggle = document.getElementById("menuToggle");
    const mainMenu = document.getElementById("mainMenu");
    const dropdown = document.querySelector(".menu-dropdown");
    const dropdownToggle = document.querySelector(".dropdown-toggle");
    const contactForm = document.getElementById("contactForm");
    const closeFormButton = document.getElementById("closeFormButton");
    const formStatus = document.getElementById("formStatus");
    const submitButton = document.getElementById("submitButton");
    const storageKey = "vektorContactDraft";
    const formcarryUrl = "https://formcarry.com/s/Q1dz-GUy2DJ";
    let formIsOpen = true;
    let formOpenIsInHistory = false;
    let lastOpenButton = null;
    let formAnimationFrame = 0;

    function setMenuOpen(isOpen) {
        menuToggle.classList.toggle("is-open", isOpen);
        mainMenu.classList.toggle("is-open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    }

    menuToggle.addEventListener("click", function () {
        setMenuOpen(!mainMenu.classList.contains("is-open"));
    });

    dropdownToggle.addEventListener("click", function () {
        const isOpen = dropdown.classList.toggle("is-open");
        dropdownToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mainMenu.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            setMenuOpen(false);
            dropdown.classList.remove("is-open");
            dropdownToggle.setAttribute("aria-expanded", "false");
        });
    });

    document.addEventListener("click", function (event) {
        if (!dropdown.contains(event.target)) {
            dropdown.classList.remove("is-open");
            dropdownToggle.setAttribute("aria-expanded", "false");
        }
    });

    function saveFormValues() {
        const formValues = {
            fullName: contactForm.elements.fullName.value,
            phone: contactForm.elements.phone.value,
            email: contactForm.elements.email.value,
            message: contactForm.elements.message.value,
            consent: contactForm.elements.consent.checked
        };

        localStorage.setItem(storageKey, JSON.stringify(formValues));
    }

    function restoreFormValues() {
        const savedValues = localStorage.getItem(storageKey);

        if (savedValues === null) {
            return;
        }

        try {
            const formValues = JSON.parse(savedValues);
            contactForm.elements.fullName.value = formValues.fullName || "";
            contactForm.elements.phone.value = formValues.phone || "";
            contactForm.elements.email.value = formValues.email || "";
            contactForm.elements.message.value = formValues.message || "";
            contactForm.elements.consent.checked = formValues.consent === true;
        } catch (error) {
            localStorage.removeItem(storageKey);
        }
    }

    function animateForm(isOpening, sourceButton) {
        cancelAnimationFrame(formAnimationFrame);

        const currentHeight = contactForm.getBoundingClientRect().height;

        if (isOpening) {
            contactForm.classList.remove("is-open", "is-closing");
            contactForm.classList.add("is-opening");
        } else {
            contactForm.classList.remove("is-open", "is-opening");
            contactForm.classList.add("is-closing");
        }

        contactForm.setAttribute("aria-hidden", String(!isOpening));
        const formHeight = contactForm.scrollHeight;
        const startHeight = isOpening ? 0 : currentHeight;
        const endHeight = isOpening ? formHeight : 0;
        const startOpacity = isOpening ? 0 : 1;
        const endOpacity = isOpening ? 1 : 0;
        const startScale = isOpening ? 0.88 : 1;
        const endScale = isOpening ? 1 : 0.94;
        const duration = 360;
        const formRect = contactForm.getBoundingClientRect();
        let originX = formRect.width / 2;
        let originY = formHeight / 2;

        if (sourceButton) {
            const buttonRect = sourceButton.getBoundingClientRect();
            originX = Math.max(0, Math.min(formRect.width, buttonRect.left + buttonRect.width / 2 - formRect.left));
            originY = Math.max(0, Math.min(formHeight, buttonRect.top + buttonRect.height / 2 - formRect.top));
        }

        contactForm.style.transformOrigin = originX + "px " + originY + "px";
        contactForm.style.height = startHeight + "px";
        contactForm.style.opacity = String(startOpacity);
        contactForm.style.transform = "scale(" + startScale + ")";

        const startTime = performance.now();

        function step(currentTime) {
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const easedProgress = isOpening
                ? 1 - Math.pow(1 - progress, 3)
                : Math.pow(progress, 2);
            const height = startHeight + (endHeight - startHeight) * easedProgress;
            const opacity = startOpacity + (endOpacity - startOpacity) * easedProgress;
            const scale = startScale + (endScale - startScale) * easedProgress;

            contactForm.style.height = height + "px";
            contactForm.style.opacity = String(opacity);
            contactForm.style.transform = "scale(" + scale + ")";

            if (progress < 1) {
                formAnimationFrame = requestAnimationFrame(step);
                return;
            }

            contactForm.classList.remove("is-opening", "is-closing");

            if (isOpening) {
                contactForm.classList.add("is-open");
                contactForm.style.height = "auto";
                contactForm.style.opacity = "1";
                contactForm.style.transform = "scale(1)";
                contactForm.scrollIntoView({ behavior: "smooth", block: "center" });
                contactForm.elements.fullName.focus({ preventScroll: true });
            } else {
                contactForm.classList.remove("is-open");
                contactForm.style.height = "0px";
                contactForm.style.opacity = "0";
                contactForm.style.transform = "scale(0.94)";
                if (lastOpenButton) {
                    lastOpenButton.focus({ preventScroll: true });
                }
            }
        }

        formAnimationFrame = requestAnimationFrame(step);
    }

    function openContactForm(event, updateUrl) {
        if (formIsOpen) {
            if (event) {
                lastOpenButton = event.currentTarget;
            }
            if (updateUrl && !formOpenIsInHistory) {
                const nextUrl = new URL(window.location.href);
                nextUrl.searchParams.set("contact", "open");
                nextUrl.hash = "contacts";
                history.pushState({ contactFormOpen: true }, "", nextUrl);
                formOpenIsInHistory = true;
            }
            contactForm.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }

        formIsOpen = true;
        lastOpenButton = event ? event.currentTarget : document.querySelector("[data-open-form]");

        if (updateUrl) {
            const nextUrl = new URL(window.location.href);
            nextUrl.searchParams.set("contact", "open");
            nextUrl.hash = "contacts";
            history.pushState({ contactFormOpen: true }, "", nextUrl);
            formOpenIsInHistory = true;
        }

        animateForm(true, lastOpenButton);
    }

    function closeContactForm(updateUrl) {
        if (!formIsOpen) {
            return;
        }

        if (updateUrl && formOpenIsInHistory) {
            history.back();
            return;
        }

        if (updateUrl) {
            const cleanUrl = new URL(window.location.href);
            cleanUrl.searchParams.delete("contact");
            history.replaceState({}, "", cleanUrl);
        }

        formIsOpen = false;
        formOpenIsInHistory = false;
        animateForm(false, null);
    }

    document.querySelectorAll("[data-open-form]").forEach(function (button) {
        button.addEventListener("click", function (event) {
            setMenuOpen(false);
            openContactForm(event, true);
        });
    });

    closeFormButton.addEventListener("click", function () {
        closeContactForm(true);
    });

    restoreFormValues();
    contactForm.addEventListener("input", saveFormValues);
    contactForm.addEventListener("change", saveFormValues);

    document.querySelectorAll(".faq-item > button").forEach(function (button) {
        button.addEventListener("click", function () {
            const faqItem = button.closest(".faq-item");
            const isOpen = faqItem.classList.toggle("is-open");
            button.setAttribute("aria-expanded", String(isOpen));
        });
    });

    const reviewCards = document.querySelectorAll(".review-card");
    let currentReview = 0;

    function showReview(index) {
        currentReview = (index + reviewCards.length) % reviewCards.length;
        reviewCards.forEach(function (card, cardIndex) {
            card.classList.toggle("is-active", cardIndex === currentReview);
        });
        document.getElementById("reviewStatus").textContent = String(currentReview + 1).padStart(2, "0") + " / " + String(reviewCards.length).padStart(2, "0");
    }

    document.getElementById("reviewPrevious").addEventListener("click", function () {
        showReview(currentReview - 1);
    });

    document.getElementById("reviewNext").addEventListener("click", function () {
        showReview(currentReview + 1);
    });

    window.addEventListener("popstate", function () {
        const shouldBeOpen = new URLSearchParams(window.location.search).get("contact") === "open";
        formOpenIsInHistory = false;

        if (shouldBeOpen && !formIsOpen) {
            openContactForm(null, false);
        } else if (!shouldBeOpen && formIsOpen) {
            closeContactForm(false);
        }
    });

    if (new URLSearchParams(window.location.search).get("contact") === "open") {
        openContactForm(null, false);
    }

    document.getElementById("slidePrevious").addEventListener("click", function () {
        const sliderTrack = document.getElementById("sliderTrack");
        sliderTrack.scrollBy({ left: -sliderTrack.clientWidth * 0.85, behavior: "smooth" });
    });

    document.getElementById("slideNext").addEventListener("click", function () {
        const sliderTrack = document.getElementById("sliderTrack");
        sliderTrack.scrollBy({ left: sliderTrack.clientWidth * 0.85, behavior: "smooth" });
    });

    contactForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (formcarryUrl.includes("YOUR-FORM-ID")) {
            formStatus.textContent = "Добавьте ссылку на форму Formcarry в файле script.js.";
            formStatus.className = "form-status error";
            return;
        }

        submitButton.disabled = true;
        submitButton.classList.add("is-loading");
        submitButton.childNodes[0].textContent = "Отправляем... ";
        formStatus.textContent = "";
        formStatus.className = "form-status";

        const formValues = {
            fullName: contactForm.elements.fullName.value,
            phone: contactForm.elements.phone.value,
            email: contactForm.elements.email.value,
            message: contactForm.elements.message.value,
            consent: contactForm.elements.consent.checked
        };

        try {
            const response = await fetch(formcarryUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(formValues)
            });
            const responseData = await response.json();

            if (!response.ok || responseData.status === "error") {
                throw new Error("Ошибка отправки формы.");
            }

            formStatus.textContent = "Спасибо! Заявка отправлена.";
            formStatus.className = "form-status success";
            contactForm.reset();
            localStorage.removeItem(storageKey);
        } catch (error) {
            formStatus.textContent = "Не удалось отправить заявку. Проверьте соединение и попробуйте ещё раз.";
            formStatus.className = "form-status error";
        } finally {
            submitButton.disabled = false;
            submitButton.classList.remove("is-loading");
            submitButton.childNodes[0].textContent = "Отправить заявку ";
        }
    });
});
