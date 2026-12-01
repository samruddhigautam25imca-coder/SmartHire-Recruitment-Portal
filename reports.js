
// ==========================================
// SMARTHIRE - DAY 18
// Reports + CSV Export - FIXED
// ==========================================

function renderReports() {
  const reportTypes = [
    {
      key: "candidates",
      title: "Candidates Report",
      description: "Complete candidate records",
      icon: "♙"
    },
    {
      key: "jobs",
      title: "Jobs Report",
      description: "All available job records",
      icon: "▤"
    },
    {
      key: "applications",
      title: "Applications Report",
      description: "Candidate application details",
      icon: "▣"
    },
    {
      key: "interviews",
      title: "Interviews Report",
      description: "Scheduled interview records",
      icon: "◷"
    }
  ];

  return `
    <section class="welcome-section">
      <p class="welcome-tag">SMART HIRE REPORTS</p>
      <h1>Reports & Export 📊</h1>
      <p class="welcome-text">
        View recruitment records and export reports as CSV files.
      </p>
    </section>

    <section class="stats-grid">
      <article class="stat-card">
        <div class="stat-icon purple">♙</div>
        <p>Total Candidates</p>
        <h2>${data.candidates.length}</h2>
      </article>

      <article class="stat-card">
        <div class="stat-icon blue">▤</div>
        <p>Total Jobs</p>
        <h2>${data.jobs.length}</h2>
      </article>

      <article class="stat-card">
        <div class="stat-icon orange">▣</div>
        <p>Total Applications</p>
        <h2>${data.applications.length}</h2>
      </article>

      <article class="stat-card">
        <div class="stat-icon green">◷</div>
        <p>Total Interviews</p>
        <h2>${data.interviews.length}</h2>
      </article>
    </section>

    <section class="panel" style="margin-top:20px;">
      <div class="panel-heading">
        <div>
          <h3>Available Reports</h3>
          <p>Download your recruitment data.</p>
        </div>
      </div>

      <div style="
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(220px,1fr));
        gap:16px;
        margin-top:20px;
      ">
        ${reportTypes.map(report => `
          <article style="
            padding:20px;
            border:1px solid #e8e7f2;
            border-radius:14px;
            background:#fff;
          ">
            <div style="font-size:28px;margin-bottom:12px;">
              ${report.icon}
            </div>

            <h3 style="margin:0 0 8px;">
              ${report.title}
            </h3>

            <p style="
              color:#64748b;
              font-size:13px;
              margin-bottom:15px;
            ">
              ${report.description}
            </p>

            <button
              class="primary-button"
              data-export="${report.key}"
              style="width:100%;"
            >
              Export CSV
            </button>
          </article>
        `).join("")}
      </div>
    </section>

    <section class="panel" style="margin-top:20px;">
      <h3>Report Information</h3>
      <p style="color:#64748b;line-height:1.8;">
        CSV files can be opened using Microsoft Excel,
        Google Sheets and other spreadsheet applications.
        Reports contain the records currently available
        in your SmartHire database.
      </p>
    </section>
  `;
}


// ------------------------------------------
// CONVERT DATA INTO CSV
// ------------------------------------------

function convertToCSV(rows, columns) {
  const escapeCSV = value => {
    let text = String(value ?? "");

    if (/^[=+\-@\t\r]/.test(text)) {
      text = "'" + text;
    }

    return '"' + text.replace(/"/g, '""') + '"';
  };

  const header = columns.map(column =>
    escapeCSV(column.label)
  ).join(",");

  const body = rows.map(row =>
    columns.map(column =>
      escapeCSV(column.value(row))
    ).join(",")
  );

  return [header, ...body].join("\r\n");
}


// ------------------------------------------
// DOWNLOAD CSV - FIXED
// ------------------------------------------

function downloadCSV(filename, csvContent) {
  const blob = new Blob(
    ["\uFEFF" + csvContent],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename + ".csv";
  link.style.display = "none";

  document.body.appendChild(link);

  link.click();

  setTimeout(() => {
    link.remove();
    URL.revokeObjectURL(url);
  }, 1500);

  return true;
}


// ------------------------------------------
// EXPORT REPORT
// ------------------------------------------

function exportReport(type) {
  let rows = [];
  let columns = [];
  let filename = "";

  if (type === "candidates") {
    rows = data.candidates;
    filename = "SmartHire_Candidates_Report";

    columns = [
      { label: "Name", value: r => r.name },
      { label: "Email", value: r => r.email },
      { label: "Skills", value: r => r.skills },
      { label: "Status", value: r => r.status }
    ];

  } else if (type === "jobs") {
    rows = data.jobs;
    filename = "SmartHire_Jobs_Report";

    columns = [
      { label: "Job Title", value: r => r.title },
      { label: "Company", value: r => r.company },
      { label: "Location", value: r => r.location },
      { label: "Status", value: r => r.status }
    ];

  } else if (type === "applications") {
    rows = data.applications;
    filename = "SmartHire_Applications_Report";

    columns = [
      {
        label: "Candidate",
        value: r => getCandidateName(r.candidate_id)
      },
      {
        label: "Job",
        value: r => getJobTitle(r.job_id)
      },
      {
        label: "Application Date",
        value: r => formatDate(r.applied_at)
      },
      { label: "Status", value: r => r.status }
    ];

  } else if (type === "interviews") {
    rows = data.interviews;
    filename = "SmartHire_Interviews_Report";

    columns = [
      {
        label: "Candidate",
        value: r => {
          const details = getApplicationDetails(r.application_id);
          return details.candidate;
        }
      },
      {
        label: "Job",
        value: r => {
          const details = getApplicationDetails(r.application_id);
          return details.job;
        }
      },
      {
        label: "Interview Date",
        value: r => formatDate(r.interview_date)
      },
      {
        label: "Interview Mode",
        value: r => r.interview_type
      },
      { label: "Status", value: r => r.status },
      { label: "Notes", value: r => r.notes }
    ];

  } else {
    alert("Invalid report type.");
    return;
  }

  if (!rows.length) {
    alert("No records available to export yet.");
    return;
  }

  try {
    const csv = convertToCSV(rows, columns);
    downloadCSV(filename, csv);

    alert("CSV download started. Check your Downloads folder.");

  } catch (error) {
    console.error("CSV Export Error:", error);
    alert("Download failed. Please try again.");
  }
}


// ------------------------------------------
// CONNECT REPORTS TO NAVIGATION
// ------------------------------------------

const originalShowPage = showPage;

showPage = function(page) {
  if (page !== "reports") {
    originalShowPage(page);
    return;
  }

  currentPage = "reports";
  searchText = "";
  statusFilter = "all";
  sortOrder = "az";

  pageTitle.textContent = "Reports";

  document.querySelectorAll(".nav-link").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === "reports"
    );
  });

  pageContent.innerHTML = renderReports();

  if (typeof closeSidebar === "function") {
    closeSidebar();
  }
};


// ------------------------------------------
// EXPORT BUTTON EVENTS
// ------------------------------------------

pageContent.addEventListener("click", event => {
  const button = event.target.closest("[data-export]");

  if (!button) return;

  exportReport(button.dataset.export);
});

console.log("SmartHire Day 18 Reports Loaded!");
