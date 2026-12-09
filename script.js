
document.addEventListener("DOMContentLoaded", () => {

    const $ = (id) => document.getElementById(id);

    const registerScreen = $("registerScreen");
    const loginScreen = $("loginScreen");
    const enrollmentScreen = $("enrollmentScreen");
    const portalScreen = $("portalScreen");
    const welcomeModal = $("welcomeModal");

    let currentUser = JSON.parse(localStorage.getItem("ccsjdmCurrentUser")) || null;
    let pendingAction = null;

    const programs = [
        "ABM",
        "HUMMS",
        "A&D",
        "TVL-ICT",
        "BEN",
        "ASSH-COMM",
        "ASSH-SOC SCI",
        "TECHPRO-ICT"
    ];

    function showScreen(screen) {
        [registerScreen, loginScreen, enrollmentScreen, portalScreen]
            .forEach(item => item.classList.add("hidden"));

        screen.classList.remove("hidden");
        window.scrollTo(0, 0);
    }

    function showWelcome(title, message, action) {
        $("welcomeTitle").textContent = title;
        $("welcomeMessage").textContent = message;

        pendingAction = action;
        welcomeModal.classList.remove("hidden");
        $("welcomeOkBtn").focus();
    }

    function hideWelcome() {
        welcomeModal.classList.add("hidden");

        if (typeof pendingAction === "function") {
            const action = pendingAction;
            pendingAction = null;
            action();
        }
    }

    function getAccounts() {
        return JSON.parse(localStorage.getItem("ccsjdmAccounts")) || [];
    }

    function saveAccounts(accounts) {
        localStorage.setItem("ccsjdmAccounts", JSON.stringify(accounts));
    }

    function getEnrollment(username) {
        return JSON.parse(
            localStorage.getItem("ccsjdmEnrollment_" + username)
        );
    }

    function saveEnrollment(username, data) {
        localStorage.setItem(
            "ccsjdmEnrollment_" + username,
            JSON.stringify(data)
        );
    }

    function getFullName(data) {
        return [
            data.firstName,
            data.middleName,
            data.lastName,
            data.suffix
        ].filter(Boolean).join(" ");
    }

    function setCurrentUser(user) {
        currentUser = user;
        localStorage.setItem("ccsjdmCurrentUser", JSON.stringify(user));
    }

    function updatePortal() {
        if (!currentUser) return;

        const enrollment = getEnrollment(currentUser.username);

        $("sidebarName").textContent = currentUser.name;
        $("sidebarInitial").textContent = currentUser.name.charAt(0).toUpperCase();

        $("homeGreeting").textContent =
            "Welcome, " + currentUser.name + "!";

        $("accountInitial").textContent =
            currentUser.name.charAt(0).toUpperCase();

        $("accountFullName").textContent = currentUser.name;
        $("accountEmail").textContent = currentUser.email;
        $("accountUsername").textContent = currentUser.username;

        $("accountStatus").textContent =
            enrollment ? "Submitted" : "Not submitted";

        $("accountProgram").textContent =
            enrollment ? enrollment.program : "Not selected";

        $("accountDate").textContent =
            enrollment ? enrollment.dateSubmitted : "-";

        $("homeEnrollmentStatus").textContent =
            enrollment ? "Enrollment submitted" : "Enrollment pending";

        renderEnrollmentDetails();
    }

    function renderEnrollmentDetails() {
        if (!currentUser) return;

        const data = getEnrollment(currentUser.username);
        const container = $("portalEnrollmentDetails");

        if (!data) {
            container.textContent = "No enrollment record yet.";
            return;
        }

        const sections = [
            {
                title: "Personal Information",
                fields: [
                    ["Full Name", getFullName(data)],
                    ["Date of Birth", data.birthDate],
                    ["Age", data.age],
                    ["Gender", data.gender],
                    ["Civil Status", data.civilStatus],
                    ["Citizenship", data.citizenship],
                    ["Place of Birth", data.birthPlace]
                ]
            },
            {
                title: "Contact and Address",
                fields: [
                    ["Email", data.email],
                    ["Mobile Number", data.phone],
                    ["Street", data.street],
                    ["Barangay", data.barangay],
                    ["City", data.city],
                    ["Province", data.province],
                    ["Postal Code", data.postalCode]
                ]
            },
            {
                title: "Parent / Guardian",
                fields: [
                    ["Full Name", data.guardianName],
                    ["Relationship", data.guardianRelationship],
                    ["Contact Number", data.guardianPhone],
                    ["Email", data.guardianEmail]
                ]
            },
            {
                title: "Emergency Contact",
                fields: [
                    ["Full Name", data.emergencyName],
                    ["Relationship", data.emergencyRelationship],
                    ["Contact Number", data.emergencyPhone]
                ]
            },
            {
                title: "Academic Information",
                fields: [
                    ["Grade Level", data.gradeLevel],
                    ["Academic Year", data.academicYear],
                    ["Previous School", data.previousSchool],
                    ["Last School Year", data.lastSchoolYear],
                    ["LRN", data.lrn],
                    ["Preferred Program", data.program]
                ]
            },
            {
                title: "Documents and Submission",
                fields: [
                    ["Documents", (data.documents || []).join(", ") || "None selected"],
                    ["Date Submitted", data.dateSubmitted]
                ]
            }
        ];

        container.replaceChildren();

        sections.forEach(section => {
            const sectionElement = document.createElement("div");
            sectionElement.className = "detail-section";

            const heading = document.createElement("h3");
            heading.textContent = section.title;

            const grid = document.createElement("div");
            grid.className = "detail-grid";

            section.fields.forEach(([label, value]) => {
                const item = document.createElement("div");
                item.className = "detail-item";

                const small = document.createElement("small");
                small.textContent = label;

                const strong = document.createElement("strong");
                strong.textContent = value || "-";

                item.append(small, strong);
                grid.appendChild(item);
            });

            sectionElement.append(heading, grid);
            container.appendChild(sectionElement);
        });
    }

    function openPortal() {
        updatePortal();
        showScreen(portalScreen);
        showPage("homePage");
    }

    // REGISTRATION

    $("registerForm").addEventListener("submit", event => {
        event.preventDefault();

        const name = $("regName").value.trim();
        const email = $("regEmail").value.trim();
        const username = $("regUsername").value.trim();
        const password = $("regPassword").value;
        const confirm = $("regConfirm").value;

        if (password !== confirm) {
            alert("Passwords do not match.");
            return;
        }

        const accounts = getAccounts();

        if (accounts.some(account => account.username.toLowerCase() === username.toLowerCase())) {
            alert("Username already exists. Please choose another.");
            return;
        }

        const user = {
            name,
            email,
            username,
            password
        };

        accounts.push(user);
        saveAccounts(accounts);
        setCurrentUser(user);

        $("enrollmentForm").reset();

        $("enrollmentForm").elements.citizenship.value = "Filipino";
        $("enrollmentForm").elements.city.value = "San Jose del Monte";
        $("enrollmentForm").elements.province.value = "Bulacan";

        showWelcome(
            "Welcome to CCSJDM!",
            "Your account has been created successfully. Please continue to enrollment.",
            () => showScreen(enrollmentScreen)
        );

        $("registerForm").reset();
    });

    // LOGIN

    $("loginForm").addEventListener("submit", event => {
        event.preventDefault();

        const username = $("loginUsername").value.trim();
        const password = $("loginPassword").value;

        const accounts = getAccounts();

        const user = accounts.find(account =>
            account.username.toLowerCase() === username.toLowerCase() &&
            account.password === password
        );

        if (!user) {
            alert("Incorrect username or password.");
            return;
        }

        setCurrentUser(user);
        $("loginForm").reset();

        if (getEnrollment(user.username)) {
            openPortal();
        } else {
            showScreen(enrollmentScreen);
        }
    });

    // SWITCH LOGIN AND REGISTER

    $("showLogin").addEventListener("click", () => {
        showScreen(loginScreen);
    });

    $("showRegister").addEventListener("click", () => {
        showScreen(registerScreen);
    });

    // ENROLLMENT

    $("enrollmentForm").addEventListener("submit", event => {
        event.preventDefault();

        if (!currentUser) {
            alert("Please log in first.");
            showScreen(loginScreen);
            return;
        }

        const form = event.currentTarget;

        if (!form.reportValidity()) return;

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        data.documents = formData.getAll("documents");
        data.dateSubmitted = new Date().toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric"
        });

        data.fullName = getFullName(data);

        saveEnrollment(currentUser.username, data);

        showWelcome(
            "Welcome to CCSJDM!",
            "Your enrollment information has been submitted successfully. You can now access your student portal.",
            () => {
                openPortal();
            }
        );
    });

    // BACK BUTTON

    $("backToRegister").addEventListener("click", () => {
        if (currentUser) {
            showScreen(registerScreen);
        } else {
            showScreen(loginScreen);
        }
    });

    // WELCOME POPUP

    $("welcomeOkBtn").addEventListener("click", hideWelcome);

    welcomeModal.addEventListener("click", event => {
        if (event.target === welcomeModal) {
            hideWelcome();
        }
    });

    // SIDEBAR NAVIGATION

    function showPage(pageId) {
        document.querySelectorAll(".portal-page").forEach(page => {
            page.classList.add("hidden");
        });

        const selectedPage = $(pageId);

        if (!selectedPage) return;

        selectedPage.classList.remove("hidden");

        document.querySelectorAll(".side-link").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.page === pageId
            );
        });

        const titles = {
            homePage: "Home",
            aboutPage: "About CCSJDM",
            programsPage: "Programs",
            enrollmentPage: "Enrollment Details",
            accountPage: "My Account",
            contactPage: "Contact"
        };

        $("topbarPageTitle").textContent = titles[pageId] || "Student Portal";

        $("sidebar").classList.remove("open");

        if (pageId === "accountPage" || pageId === "enrollmentPage") {
            updatePortal();
        }

        window.scrollTo(0, 0);
    }

    document.addEventListener("click", event => {
        const pageButton = event.target.closest("[data-page]");

        if (pageButton) {
            const pageId = pageButton.dataset.page;

            if (pageId && $(pageId)) {
                if (!currentUser) {
                    showScreen(loginScreen);
                    return;
                }

                showPage(pageId);
            }
        }
    });

    // PROGRAM SELECTION

    document.querySelectorAll("[data-program]").forEach(button => {
        button.addEventListener("click", () => {
            if (!programs.includes(button.dataset.program)) return;

            $("programSelect").value = button.dataset.program;

            if (!currentUser) {
                showScreen(loginScreen);
                return;
            }

            const enrollment = getEnrollment(currentUser.username);

            if (enrollment) {
                const form = $("enrollmentForm");

                Object.entries(enrollment).forEach(([key, value]) => {
                    if (key === "documents" || key === "dateSubmitted" || key === "fullName") return;

                    const field = form.elements.namedItem(key);

                    if (!field) return;

                    if (field.type === "checkbox") {
                        field.checked = Array.isArray(value) && value.includes(field.value);
                    } else if (field.type !== "submit" && field.type !== "button") {
                        field.value = value ?? "";
                    }
                });
            }

            showScreen(enrollmentScreen);
            $("programSelect").value = button.dataset.program;
        });
    });

    // EDIT ENROLLMENT

    $("editEnrollmentBtn").addEventListener("click", () => {
        if (!currentUser) return;

        const data = getEnrollment(currentUser.username);

        if (data) {
            const form = $("enrollmentForm");

            Object.entries(data).forEach(([key, value]) => {
                if (key === "documents" || key === "dateSubmitted" || key === "fullName") return;

                const field = form.elements.namedItem(key);

                if (!field) return;

                if (field.type === "checkbox") {
                    field.checked = Array.isArray(data.documents) && data.documents.includes(field.value);
                } else {
                    field.value = value ?? "";
                }
            });

            form.querySelectorAll('input[name="documents"]').forEach(input => {
                input.checked = (data.documents || []).includes(input.value);
            });
        }

        showScreen(enrollmentScreen);
    });

    // CONTACT FORM

    $("contactForm").addEventListener("submit", event => {
        event.preventDefault();

        const name = $("contactName").value.trim();
        const email = $("contactEmail").value.trim();
        const subject = $("contactSubject").value.trim();
        const message = $("contactMessage").value.trim();

        const body = encodeURIComponent(
            "Name: " + name +
            "\nEmail: " + email +
            "\n\nMessage:\n" + message
        );

        window.location.href =
            "mailto:?subject=" + encodeURIComponent(subject) +
            "&body=" + body;
    });

    // MOBILE SIDEBAR

    $("menuToggle").addEventListener("click", () => {
        $("sidebar").classList.toggle("open");
    });

    document.addEventListener("click", event => {
        if (
            window.innerWidth <= 760 &&
            !$("sidebar").contains(event.target) &&
            event.target !== $("menuToggle")
        ) {
            $("sidebar").classList.remove("open");
        }
    });

    // LOGOUT

    function logout() {
        currentUser = null;
        localStorage.removeItem("ccsjdmCurrentUser");
        showScreen(loginScreen);
    }

    $("logoutBtn").addEventListener("click", logout);
    $("enrollmentLogout").addEventListener("click", logout);

    // RESTORE SESSION

    if (currentUser) {
        if (getEnrollment(currentUser.username)) {
            openPortal();
        } else {
            showScreen(enrollmentScreen);
        }
    } else {
        showScreen(registerScreen);
    }

});
