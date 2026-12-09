
document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. GET HTML ELEMENTS
    // =====================================

    const $ = (id) => document.getElementById(id);

    const registerScreen = $("registerScreen");
    const loginScreen = $("loginScreen");
    const enrollmentScreen = $("enrollmentScreen");
    const portalScreen = $("portalScreen");
    const welcomeModal = $("welcomeModal");

    let currentUser = null;
    let pendingAction = null;

    try {
        currentUser = JSON.parse(
            localStorage.getItem("ccsjdmCurrentUser")
        );
    } catch (error) {
        localStorage.removeItem("ccsjdmCurrentUser");
    }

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

    // =====================================
    // 2. SCREEN NAVIGATION
    // =====================================

    function showScreen(screen) {

        [
            registerScreen,
            loginScreen,
            enrollmentScreen,
            portalScreen
        ].forEach(function (item) {
            if (item) item.classList.add("hidden");
        });

        if (screen) {
            screen.classList.remove("hidden");
        }

        window.scrollTo(0, 0);
    }

    // =====================================
    // 3. WELCOME POPUP
    // =====================================

    function showWelcome(title, message, action) {

        if (!welcomeModal) {
            if (action) action();
            return;
        }

        $("welcomeTitle").textContent = title;
        $("welcomeMessage").textContent = message;

        pendingAction = action || null;

        welcomeModal.classList.remove("hidden");

        $("welcomeOkBtn").focus();
    }

    function closeWelcome() {

        welcomeModal.classList.add("hidden");

        const action = pendingAction;
        pendingAction = null;

        if (typeof action === "function") {
            action();
        }
    }

    $("welcomeOkBtn").addEventListener("click", closeWelcome);

    welcomeModal.addEventListener("click", function (event) {
        if (event.target === welcomeModal) {
            closeWelcome();
        }
    });

    // =====================================
    // 4. LOCAL STORAGE FUNCTIONS
    // =====================================

    function getAccounts() {

        try {
            return JSON.parse(
                localStorage.getItem("ccsjdmAccounts")
            ) || [];
        } catch (error) {
            return [];
        }
    }

    function saveAccounts(accounts) {

        localStorage.setItem(
            "ccsjdmAccounts",
            JSON.stringify(accounts)
        );
    }

    function saveCurrentUser(user) {

        currentUser = user;

        localStorage.setItem(
            "ccsjdmCurrentUser",
            JSON.stringify(user)
        );
    }

    function getEnrollment(username) {

        try {
            return JSON.parse(
                localStorage.getItem(
                    "ccsjdmEnrollment_" + username
                )
            );
        } catch (error) {
            return null;
        }
    }

    function saveEnrollment(username, data) {

        localStorage.setItem(
            "ccsjdmEnrollment_" + username,
            JSON.stringify(data)
        );
    }

    // =====================================
    // 5. REGISTRATION
    // =====================================

    $("registerForm").addEventListener("submit", function (event) {

        event.preventDefault();

        const name = $("regName").value.trim();
        const email = $("regEmail").value.trim();
        const username = $("regUsername").value.trim();
        const password = $("regPassword").value;
        const confirmPassword = $("regConfirm").value;

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        if (password.length < 6) {
            alert("Password must contain at least 6 characters.");
            return;
        }

        const accounts = getAccounts();

        const existingUser = accounts.some(function (account) {
            return account.username.toLowerCase() ===
                username.toLowerCase();
        });

        if (existingUser) {
            alert("Username already exists. Please choose another.");
            return;
        }

        const newUser = {
            name: name,
            email: email,
            username: username,
            password: password
        };

        accounts.push(newUser);

        saveAccounts(accounts);
        saveCurrentUser(newUser);

        $("registerForm").reset();

        $("enrollmentForm").reset();

        $("enrollmentForm").elements.citizenship.value = "Filipino";
        $("enrollmentForm").elements.city.value = "San Jose del Monte";
        $("enrollmentForm").elements.province.value = "Bulacan";

        showWelcome(
            "Welcome to CCSJDM!",
            "Your account has been created successfully. Please complete your enrollment.",
            function () {
                showScreen(enrollmentScreen);
            }
        );

    });

    // =====================================
    // 6. LOGIN
    // =====================================

    $("loginForm").addEventListener("submit", function (event) {

        event.preventDefault();

        const username = $("loginUsername").value.trim();
        const password = $("loginPassword").value;

        const accounts = getAccounts();

        const user = accounts.find(function (account) {

            return (
                account.username.toLowerCase() === username.toLowerCase() &&
                account.password === password
            );

        });

        if (!user) {
            alert("Incorrect username or password.");
            return;
        }

        saveCurrentUser(user);

        $("loginForm").reset();

        const enrollment = getEnrollment(user.username);

        if (enrollment) {

            openPortal();

        } else {

            showScreen(enrollmentScreen);

        }

    });

    // =====================================
    // 7. SWITCH LOGIN AND REGISTRATION
    // =====================================

    $("showLogin").addEventListener("click", function () {
        showScreen(loginScreen);
    });

    $("showRegister").addEventListener("click", function () {
        showScreen(registerScreen);
    });

    // =====================================
    // 8. ENROLLMENT SUBMISSION
    // =====================================

    $("enrollmentForm").addEventListener("submit", function (event) {

        event.preventDefault();

        if (!currentUser) {

            alert("Please log in first.");

            showScreen(loginScreen);

            return;
        }

        const form = $("enrollmentForm");

        if (!form.reportValidity()) {
            return;
        }

        const formData = new FormData(form);

        const enrollmentData = Object.fromEntries(
            formData.entries()
        );

        enrollmentData.documents = formData.getAll("documents");

        enrollmentData.dateSubmitted =
            new Date().toLocaleDateString("en-PH", {
                year: "numeric",
                month: "long",
                day: "numeric"
            });

        enrollmentData.fullName = [
            enrollmentData.firstName,
            enrollmentData.middleName,
            enrollmentData.lastName,
            enrollmentData.suffix
        ].filter(Boolean).join(" ");

        // SAVE ENROLLMENT

        saveEnrollment(
            currentUser.username,
            enrollmentData
        );

        // SHOW SUCCESS POPUP

        showWelcome(
            "Welcome to CCSJDM!",
            "Your enrollment has been successfully submitted. Click OK to continue to your homepage.",
            function () {

                // THIS OPENS THE HOMEPAGE

                openPortal();

            }
        );

    });

    // =====================================
    // 9. OPEN HOMEPAGE
    // =====================================

    function openPortal() {

        if (!currentUser) {
            showScreen(loginScreen);
            return;
        }

        updatePortal();

        showScreen(portalScreen);

        showPage("homePage");

    }

    // =====================================
    // 10. UPDATE STUDENT INFORMATION
    // =====================================

    function updatePortal() {

        if (!currentUser) return;

        const enrollment = getEnrollment(
            currentUser.username
        );

        const name = currentUser.name || "Student";

        // SIDEBAR

        $("sidebarName").textContent = name;

        $("sidebarInitial").textContent =
            name.charAt(0).toUpperCase();

        // HOMEPAGE

        $("homeGreeting").textContent =
            "Welcome, " + name + "!";

        // ACCOUNT

        $("accountInitial").textContent =
            name.charAt(0).toUpperCase();

        $("accountFullName").textContent = name;

        $("accountEmail").textContent =
            currentUser.email;

        $("accountUsername").textContent =
            currentUser.username;

        $("accountStatus").textContent =
            enrollment ? "Submitted" : "Not submitted";

        $("accountProgram").textContent =
            enrollment ? enrollment.program : "Not selected";

        $("accountDate").textContent =
            enrollment ? enrollment.dateSubmitted : "-";

        // OPTIONAL STATUS ELEMENT

        const statusElement = $("homeEnrollmentStatus");

        if (statusElement) {

            statusElement.textContent = enrollment
                ? "Enrollment submitted"
                : "Enrollment pending";

        }

        renderEnrollmentDetails();

    }

    // =====================================
    // 11. DISPLAY ENROLLMENT DETAILS
    // =====================================

    function renderEnrollmentDetails() {

        if (!currentUser) return;

        const data = getEnrollment(currentUser.username);

        const container = $("portalEnrollmentDetails");

        if (!container) return;

        container.replaceChildren();

        if (!data) {

            container.textContent =
                "No enrollment record yet.";

            return;
        }

        const sections = [

            {
                title: "Personal Information",
                fields: [
                    ["Full Name", data.fullName],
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
                    ["Program", data.program]
                ]
            },

            {
                title: "Documents",
                fields: [
                    [
                        "Submitted Documents",
                        (data.documents || []).join(", ") || "None selected"
                    ],
                    ["Date Submitted", data.dateSubmitted]
                ]
            }

        ];

        sections.forEach(function (section) {

            const sectionElement =
                document.createElement("div");

            sectionElement.className = "detail-section";

            const heading =
                document.createElement("h3");

            heading.textContent = section.title;

            const grid =
                document.createElement("div");

            grid.className = "detail-grid";

            section.fields.forEach(function (field) {

                const item =
                    document.createElement("div");

                item.className = "detail-item";

                const small =
                    document.createElement("small");

                small.textContent = field[0];

                const strong =
                    document.createElement("strong");

                strong.textContent = field[1] || "-";

                item.append(small, strong);

                grid.appendChild(item);

            });

            sectionElement.append(heading, grid);

            container.appendChild(sectionElement);

        });

    }

    // =====================================
    // 12. SIDEBAR PAGE NAVIGATION
    // =====================================

    function showPage(pageId) {

        const pages = document.querySelectorAll(".portal-page");

        pages.forEach(function (page) {
            page.classList.add("hidden");
        });

        const selectedPage = $(pageId);

        if (!selectedPage) return;

        selectedPage.classList.remove("hidden");

        document.querySelectorAll(".side-link").forEach(function (button) {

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

        $("topbarPageTitle").textContent =
            titles[pageId] || "Student Portal";

        $("sidebar").classList.remove("open");

        if (
            pageId === "accountPage" ||
            pageId === "enrollmentPage"
        ) {
            updatePortal();
        }

        window.scrollTo(0, 0);

    }

    // HANDLE ALL PAGE BUTTONS

    document.addEventListener("click", function (event) {

        const button = event.target.closest("[data-page]");

        if (!button) return;

        const pageId = button.dataset.page;

        if (!$(pageId)) return;

        if (!currentUser) {

            showScreen(loginScreen);

            return;

        }

        showPage(pageId);

    });

    // =====================================
    // 13. PROGRAM SELECTION
    // =====================================

    document.querySelectorAll("[data-program]").forEach(function (button) {

        button.addEventListener("click", function () {

            const selectedProgram = button.dataset.program;

            if (!programs.includes(selectedProgram)) return;

            if (!currentUser) {
                showScreen(loginScreen);
                return;
            }

            const form = $("enrollmentForm");

            const savedData = getEnrollment(
                currentUser.username
            );

            if (savedData) {

                Object.keys(savedData).forEach(function (key) {

                    const field = form.elements.namedItem(key);

                    if (!field) return;

                    if (key === "documents") return;

                    if (field.type === "checkbox") {
                        field.checked = false;
                    } else if (
                        field.type !== "button" &&
                        field.type !== "submit"
                    ) {
                        field.value = savedData[key] || "";
                    }

                });

                form.querySelectorAll(
                    'input[name="documents"]'
                ).forEach(function (input) {

                    input.checked =
                        (savedData.documents || []).includes(input.value);

                });

            }

            $("programSelect").value = selectedProgram;

            showScreen(enrollmentScreen);

        });

    });

    // =====================================
    // 14. EDIT ENROLLMENT
    // =====================================

    $("editEnrollmentBtn").addEventListener("click", function () {

        if (!currentUser) return;

        const data = getEnrollment(currentUser.username);

        if (!data) {
            showScreen(enrollmentScreen);
            return;
        }

        const form = $("enrollmentForm");

        Object.keys(data).forEach(function (key) {

            const field = form.elements.namedItem(key);

            if (!field) return;

            if (key === "documents") return;

            if (field.type !== "checkbox") {
                field.value = data[key] || "";
            }

        });

        form.querySelectorAll(
            'input[name="documents"]'
        ).forEach(function (input) {

            input.checked =
                (data.documents || []).includes(input.value);

        });

        showScreen(enrollmentScreen);

    });

    // =====================================
    // 15. BACK BUTTON
    // =====================================

    $("backToRegister").addEventListener("click", function () {

        if (currentUser) {
            showScreen(loginScreen);
        } else {
            showScreen(registerScreen);
        }

    });

    // =====================================
    // 16. CONTACT FORM
    // =====================================

    $("contactForm").addEventListener("submit", function (event) {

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
            "mailto:?subject=" +
            encodeURIComponent(subject) +
            "&body=" + body;

    });

    // =====================================
    // 17. MOBILE SIDEBAR
    // =====================================

    $("menuToggle").addEventListener("click", function () {

        $("sidebar").classList.toggle("open");

    });

    document.addEventListener("click", function (event) {

        if (
            window.innerWidth <= 760 &&
            !$("sidebar").contains(event.target) &&
            !$("menuToggle").contains(event.target)
        ) {

            $("sidebar").classList.remove("open");

        }

    });

    // =====================================
    // 18. LOGOUT
    // =====================================

    function logout() {

        currentUser = null;

        localStorage.removeItem("ccsjdmCurrentUser");

        $("sidebar").classList.remove("open");

        showScreen(loginScreen);

    }

    $("logoutBtn").addEventListener("click", logout);

    $("enrollmentLogout").addEventListener("click", logout);

    // =====================================
    // 19. RESTORE LOGIN SESSION
    // =====================================

    if (currentUser) {

        const savedEnrollment = getEnrollment(
            currentUser.username
        );

        if (savedEnrollment) {

            openPortal();

        } else {

            showScreen(enrollmentScreen);

        }

    } else {

        showScreen(registerScreen);

    }

});

// =====================================
// DELETE ACCOUNT
// =====================================

const deleteAccountBtn = $("deleteAccountBtn");

if (deleteAccountBtn) {

    deleteAccountBtn.addEventListener("click", function () {

        if (!currentUser) {
            alert("No logged-in account found.");
            return;
        }

        const confirmation = confirm(
            "Are you sure you want to delete your CCSJDM account?\n\n" +
            "Your account and enrollment information will be permanently deleted from this browser."
        );

        if (!confirmation) {
            return;
        }

        const username = currentUser.username;

        // Delete account from saved accounts
        const accounts = getAccounts();

        const updatedAccounts = accounts.filter(function (account) {
            return account.username !== username;
        });

        saveAccounts(updatedAccounts);

        // Delete enrollment information
        localStorage.removeItem(
            "ccsjdmEnrollment_" + username
        );

        // Clear current session
        localStorage.removeItem("ccsjdmCurrentUser");

        currentUser = null;

        // Return to registration
        showScreen(registerScreen);

        alert("Your CCSJDM account has been deleted successfully.");

    });

}
