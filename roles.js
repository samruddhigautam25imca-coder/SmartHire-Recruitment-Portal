
// ==========================================
// SMARTHIRE - DAY 20
// USER & ADMIN ROLE SYSTEM
// ==========================================

let smartHireCurrentRole = "user";
let smartHireRoleBadge = null;

// Create role badge
function createSmartHireRoleBadge() {
    const pageTitle = document.getElementById("pageTitle");

    if (!pageTitle) return;

    if (!smartHireRoleBadge) {
        smartHireRoleBadge = document.createElement("span");

        smartHireRoleBadge.id = "smartHireRoleBadge";

        smartHireRoleBadge.style.display = "inline-block";
        smartHireRoleBadge.style.marginLeft = "10px";
        smartHireRoleBadge.style.padding = "5px 12px";
        smartHireRoleBadge.style.borderRadius = "20px";
        smartHireRoleBadge.style.fontSize = "11px";
        smartHireRoleBadge.style.fontWeight = "700";
        smartHireRoleBadge.style.verticalAlign = "middle";
    }

    smartHireRoleBadge.textContent =
        smartHireCurrentRole.toUpperCase();

    if (smartHireCurrentRole === "admin") {
        smartHireRoleBadge.style.background = "#e8e5ff";
        smartHireRoleBadge.style.color = "#6257e8";
    } else {
        smartHireRoleBadge.style.background = "#e5f3ff";
        smartHireRoleBadge.style.color = "#1672b8";
    }

    if (pageTitle.nextElementSibling !== smartHireRoleBadge) {
        pageTitle.insertAdjacentElement(
            "afterend",
            smartHireRoleBadge
        );
    }
}

// Load logged-in user's role
async function loadSmartHireRole() {
    try {
        const { data: sessionData, error: sessionError } =
            await db.auth.getSession();

        if (sessionError) throw sessionError;

        const session = sessionData.session;

        if (!session) {
            smartHireCurrentRole = "user";

            if (smartHireRoleBadge) {
                smartHireRoleBadge.remove();
            }

            return;
        }

        const { data, error } = await db
            .from("user_roles")
            .select("role")
            .eq("user_id", session.user.id)
            .maybeSingle();

        if (error) throw error;

        smartHireCurrentRole = data?.role || "user";

        createSmartHireRoleBadge();

        console.log(
            "SmartHire Role:",
            smartHireCurrentRole
        );

    } catch (error) {
        console.error("Role loading error:", error);
    }
}

// Update badge whenever page changes
const smartHireOriginalShowPage = showPage;

showPage = function(page) {
    smartHireOriginalShowPage(page);

    setTimeout(() => {
        createSmartHireRoleBadge();
    }, 100);
};

// Check session
async function checkSmartHireRole() {
    await loadSmartHireRole();
}

// Listen for login/logout
db.auth.onAuthStateChange((event, session) => {

    if (event === "SIGNED_IN") {
        setTimeout(() => {
            loadSmartHireRole();
        }, 300);
    }

    if (event === "SIGNED_OUT") {
        smartHireCurrentRole = "user";

        if (smartHireRoleBadge) {
            smartHireRoleBadge.remove();
        }
    }
});

// Start role system
checkSmartHireRole();

console.log("SmartHire Day 20 Role System Loaded!");
