"use strict";

const SUPABASE_URL =
    window.SUPABASE_URL || "https://abhtxsufvhlixtqgcivk.supabase.co";

const SUPABASE_ANON_KEY =
    window.SUPABASE_ANON_KEY ||
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiaHR4c3VmdmhsaXh0cWdjaXZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA5NTUyMjQsImV4cCI6MjEwNjUzMTIyNH0.jw38FYru71ZH7O_maPl5Ceaict38kzEi9NuGUBE2pJU";

const $ = id => document.getElementById(id);

let client = null;
let currentUser = null;
let coordinatorRecord = null;
let isCoordinator = false;

let allEvents = [];
let eventBookingsMap = new Map();
let venueMap = new Map();
let venuesList = [];
let timingFilter = "all"; // "all" | "upcoming" | "past"
let typeFilter = "all";
let searchQuery = "";

let lastFocusedElement = null;
let currentModalEvent = null;
let editingEventId = null;
let toastTimeout = null;

/* ===================================
   TRANSLATIONS
=================================== */

const translations = {
    en: {
        home: "Home",
        events: "Events",
        profile: "Profile",
        coordinatorEvents: "Coordinator Events",
        createEvent: "+ Create Event",
        createVenue: "+ Create Venue",
        signOut: "Sign Out",
        coordinator: "Coordinator",
        coordinatorEyebrow: "COORDINATOR DASHBOARD",
        allEventsHeading: "My Coordinator Events",
        allEventsSubtitle:
            "View and manage events created by you in one centralized schedule.",
        statTotalEvents: "Total Created Events",
        statUpcomingEvents: "Upcoming Events",
        statPastEvents: "Past Events",
        statConfirmedBookings: "Confirmed Bookings",
        statWaitlistedStudents: "Waitlisted Students",
        statTotalCapacity: "Total Venue Capacity",
        filterAll: "All Events",
        filterUpcoming: "Upcoming",
        filterPast: "Past",
        searchPlaceholder: "Search by title, venue, or type...",
        allTypes: "All Types",
        typeWorkshop: "Workshop",
        typeSeminar: "Seminar",
        typePlay: "Play",
        dateLabel: "Date",
        timeLabel: "Time",
        venueLabel: "Venue",
        capacityLabel: "Capacity",
        seats: "seats",
        confirmed: "Confirmed",
        waitlisted: "Waitlisted",
        remainingSeats: "Remaining Seats",
        totalCapacity: "Total Capacity",
        descriptionHeading: "Description",
        viewDetails: "View Details",
        addToCalendar: "Add to Google Calendar",
        close: "Close",
        upcoming: "Upcoming",
        past: "Past",
        venueUnavailable: "Venue unavailable",
        noDescriptionAvailable: "No description available.",
        noEventsAvailable: "No events created by you yet.",
        noEventsFound: "No events found",
        noFilteredEvents: "No events match this filter.",
        loadingEvents: "Loading events...",
        errorLoading: "Unable to load events. Please try again later.",
        pleaseSignIn: "Please sign in as a coordinator to view coordinator events.",
        onlyCoordinators: "Only coordinators can view coordinator events.",
        unableToConnect: "Unable to connect to Supabase.",
        unableToVerify: "Unable to verify coordinator access. Check the Supabase configuration.",
        edit: "Edit",
        editEvent: "Edit Event",
        editEventHeading: "Edit Event",
        saveChanges: "Save Changes",
        cancel: "Cancel",
        selectVenue: "Select a venue",
        selectType: "Select a type",
        eventTitle: "Event title",
        eventType: "Event type",
        startTime: "Start time",
        endTime: "End time",
        eventUpdatedSuccess: "Event updated successfully.",
        downloadTurnoutReport: "Download Turnout Report",
        exportingReport: "Generating Report...",
        reportDownloaded: "Turnout report downloaded.",
        reportError: "Unable to generate turnout report.",
        reportEmailFetchError: "Unable to retrieve attendee emails. Turnout report download cancelled.",
        pastEventRequiredForReport: "Turnout reports can only be downloaded for past events.",
        invalidAttendanceWarning: "Warning: {count} invalid attendance record(s) with no matching booking were excluded from the report.",
        exportConfirmedRoster: "Export Confirmed Roster",
        exportingConfirmedRoster: "Exporting Roster...",
        confirmedRosterDownloaded: "Confirmed attendee roster exported.",
        confirmedRosterError: "Unable to export confirmed roster.",
        rosterEmailFetchError: "Unable to retrieve attendee emails. Roster export cancelled.",
        eventSelectionRequired: "Event selection is required.",
        eventNotFound: "Event not found."
    },
    ar: {
        home: "الرئيسية",
        events: "الفعاليات",
        profile: "الملف الشخصي",
        coordinatorEvents: "فعاليات المنسق",
        createEvent: "+ إنشاء فعالية",
        createVenue: "+ إنشاء قاعة",
        signOut: "تسجيل الخروج",
        coordinator: "منسق",
        coordinatorEyebrow: "لوحة تحكم المنسق",
        allEventsHeading: "فعالياتي كمنسق",
        allEventsSubtitle:
            "عرض وإدارة الفعاليات التي أنشأتها السابقة والقادمة في جدول مركزي واحد.",
        statTotalEvents: "إجمالي الفعاليات المنشأة",
        statUpcomingEvents: "الفعاليات القادمة",
        statPastEvents: "الفعاليات السابقة",
        statConfirmedBookings: "الحجوزات المؤكدة",
        statWaitlistedStudents: "طلاب قائمة الانتظار",
        statTotalCapacity: "إجمالي سعة القاعات",
        filterAll: "جميع الفعاليات",
        filterUpcoming: "القادمة",
        filterPast: "السابقة",
        searchPlaceholder: "بحث بالعنوان أو القاعة أو النوع...",
        allTypes: "جميع الأنواع",
        typeWorkshop: "ورشة عمل",
        typeSeminar: "ندوة",
        typePlay: "مسرحية",
        dateLabel: "التاريخ",
        timeLabel: "الوقت",
        venueLabel: "القاعة",
        capacityLabel: "السعة",
        seats: "مقعد",
        confirmed: "المؤكدة",
        waitlisted: "قائمة الانتظار",
        remainingSeats: "المقاعد المتبقية",
        totalCapacity: "السعة الإجمالية",
        descriptionHeading: "الوصف",
        viewDetails: "عرض التفاصيل",
        addToCalendar: "إضافة إلى تقويم Google",
        close: "إغلاق",
        upcoming: "قادمة",
        past: "سابقة",
        venueUnavailable: "المكان غير متوفر",
        noDescriptionAvailable: "لا يوجد وصف متاح.",
        noEventsAvailable: "لا توجد فعاليات متاحة.",
        noEventsFound: "لم يتم العثور على فعاليات",
        noFilteredEvents: "لا توجد فعاليات تطابق هذا الفلتر.",
        loadingEvents: "جارٍ تحميل الفعاليات...",
        errorLoading: "تعذر تحميل الفعاليات. يرجى المحاولة لاحقاً.",
        pleaseSignIn: "يرجى تسجيل الدخول كمنسق لعرض فعاليات المنسق.",
        onlyCoordinators: "يمكن للمنسقين فقط عرض فعاليات المنسق.",
        unableToConnect: "تعذر الاتصال بقاعدة البيانات.",
        unableToVerify: "تعذر التحقق من صلاحيات المنسق. يرجى التحقق من الإعدادات.",
        edit: "تعديل",
        editEvent: "تعديل الفعالية",
        editEventHeading: "تعديل تفاصيل الفعالية",
        saveChanges: "حفظ التعديلات",
        cancel: "إلغاء",
        selectVenue: "اختر القاعة",
        selectType: "اختر النوع",
        eventTitle: "عنوان الفعالية",
        eventType: "نوع الفعالية",
        startTime: "وقت البدء",
        endTime: "وقت الانتهاء",
        eventUpdatedSuccess: "تم تحديث الفعالية بنجاح.",
        downloadTurnoutReport: "تحميل تقرير الحضور",
        exportingReport: "جارٍ إنشاء التقرير...",
        reportDownloaded: "تم تحميل تقرير الحضور.",
        reportError: "تعذر إنشاء تقرير الحضور.",
        reportEmailFetchError: "تعذر استرجاع البريد الإلكتروني للمشاركين. تم إلغاء تحميل التقرير.",
        pastEventRequiredForReport: "يمكن تحميل تقارير الحضور للفعاليات السابقة فقط.",
        invalidAttendanceWarning: "تحذير: تم استبعاد {count} سجل حضور غير صالح بدون حجز مطابق من التقرير.",
        exportConfirmedRoster: "تصدير قائمة الحضور المؤكدين",
        exportingConfirmedRoster: "جارٍ تصدير القائمة...",
        confirmedRosterDownloaded: "تم تصدير قائمة الحضور المؤكدين.",
        confirmedRosterError: "تعذر تصدير قائمة الحضور المؤكدين.",
        rosterEmailFetchError: "تعذر استرجاع البريد الإلكتروني للمشاركين. تم إلغاء التصدير.",
        eventSelectionRequired: "تحديد الفعالية مطلوب.",
        eventNotFound: "الفعالية غير موجودة."
    }
};

function lang() {
    return document.documentElement.lang === "ar" ? "ar" : "en";
}

function t(key) {
    return translations[lang()]?.[key] || key;
}

function setMessage(keyOrText, type) {
    const message = $("access-message");
    if (!message) return;

    if (!keyOrText) {
        message.textContent = "";
        message.className = "form-message";
        delete message.dataset.i18nKey;
        return;
    }

    message.dataset.i18nKey = keyOrText;
    message.textContent = translations[lang()]?.[keyOrText] || keyOrText;
    message.className = `form-message ${type || ""}`.trim();
}

function showToast(messageText) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = messageText;
    toast.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.hidden = true;
    }, 4000);
}

function escapeHTML(value) {
    return String(value ?? "")
        .replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
}

/* ===================================
   TIMING / DATE LOGIC
=================================== */

function isPastEvent(event) {
    if (!event || !event.event_date) return false;

    const now = new Date();
    const currentDate = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");

    if (event.event_date < currentDate) return true;
    if (event.event_date > currentDate) return false;

    const timeToCheck = event.end_time || event.start_time;
    if (!timeToCheck) return false;

    const currentTime = [
        String(now.getHours()).padStart(2, "0"),
        String(now.getMinutes()).padStart(2, "0"),
        String(now.getSeconds()).padStart(2, "0")
    ].join(":");

    return timeToCheck < currentTime;
}

function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value + "T00:00:00");
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat(
        lang() === "ar" ? "ar-KW" : "en-KW",
        {
            year: "numeric",
            month: "short",
            day: "numeric"
        }
    ).format(date);
}

function formatTimeRange(event) {
    const start = String(event.start_time || "").slice(0, 5);
    const end = String(event.end_time || "").slice(0, 5);

    if (start && end) return `${start} – ${end}`;
    return start || end || "—";
}

/* ===================================
   VENUE AND DESCRIPTION HELPERS
=================================== */

function getVenueDisplay(venueId) {
    if (venueId === null || venueId === undefined || venueId === "") {
        return {
            displayName: t("venueUnavailable"),
            location: "",
            roomCapacity: null,
            isUnavailable: true
        };
    }

    const venue = venueMap.get(Number(venueId));
    if (!venue) {
        return {
            displayName: t("venueUnavailable"),
            location: "",
            roomCapacity: null,
            isUnavailable: true
        };
    }

    const locationText = venue.location ? ` — ${venue.location}` : "";
    return {
        displayName: `${venue.venue_name}${locationText}`,
        venueName: venue.venue_name,
        location: venue.location || "",
        roomCapacity: venue.room_capacity,
        isUnavailable: false
    };
}

function getDescriptionDisplay(description) {
    if (!description || !description.trim()) {
        return {
            text: t("noDescriptionAvailable"),
            isMissing: true
        };
    }
    return {
        text: description.trim(),
        isMissing: false
    };
}

/* ===================================
   RENDERING EVENTS & STATS
=================================== */

async function loadBookings() {
    eventBookingsMap.clear();
    const eventIds = allEvents.map(e => e.event_id).filter(Boolean);
    if (!client || eventIds.length === 0) return;

    try {
        const { data, error } = await client
            .from("bookings")
            .select("booking_id, event_id, status")
            .in("event_id", eventIds);

        if (error) {
            console.warn("Could not load bookings for coordinator events:", error);
            return;
        }

        (data || []).forEach(b => {
            const evId = Number(b.event_id);
            if (!eventBookingsMap.has(evId)) {
                eventBookingsMap.set(evId, { confirmed: 0, waitlisted: 0 });
            }
            const record = eventBookingsMap.get(evId);
            if (b.status === "Confirmed") {
                record.confirmed++;
            } else if (b.status === "Waitlisted") {
                record.waitlisted++;
            }
        });
    } catch (err) {
        console.warn("Could not load bookings for coordinator events:", err);
    }
}

/* ===================================
   TURNOUT REPORT EXPORT (#19 - PRO PDF)
=================================== */

function formatCheckInTime(value) {
    if (!value) return "—";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return String(value);
    return parsed.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function openPrintFallbackPDF(summary, checkedInAttendees) {
    const rowsHtml = checkedInAttendees.length
        ? checkedInAttendees.map((a, idx) => `
            <tr>
                <td>${idx + 1}</td>
                <td>${escapeHTML(a.name)}</td>
                <td>${escapeHTML(a.universityId)}</td>
                <td>${escapeHTML(a.email)}</td>
               <td>${escapeHTML(a.checkInTime)}</td>
<td style="font-weight:bold;color:${a.status === "Attended" ? "#16a34a" : "#dc2626"}">
    ${escapeHTML(a.status)}
</td>
            </tr>`).join("")
        : `<tr><td colspan="6" style="text-align:center;color:#666;">No confirmed attendees recorded.</td></tr>`;
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHTML(summary.title)} - Turnout Report</title>
    <style>
        body{font-family:Arial,sans-serif;color:#1f2937;margin:32px;}
        .banner{background:#002856;color:#fff;padding:20px 24px;border-bottom:4px solid #F8D81B;border-radius:8px 8px 0 0;}
        .banner h1{margin:0;font-size:20px;} .banner p{margin:4px 0 0;font-size:12px;opacity:.9;}
        .meta{display:grid;grid-template-columns:1fr 1fr;gap:8px 20px;background:#f9fafb;border:1px solid #e5e7eb;padding:16px;margin-top:16px;border-radius:6px;font-size:13px;}
        .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:18px 0;}
        .kpi{border:1px solid #e5e7eb;border-top:3px solid #002856;border-radius:6px;padding:12px;text-align:center;}
        .kpi strong{display:block;font-size:20px;color:#002856;} .kpi span{font-size:11px;color:#6b7280;text-transform:uppercase;}
        table{width:100%;border-collapse:collapse;font-size:12px;margin-top:10px;}
        th{background:#002856;color:#fff;text-align:left;padding:8px 10px;}
        td{padding:8px 10px;border-bottom:1px solid #e5e7eb;}
        tr:nth-child(even) td{background:#f9fafb;}
    </style></head><body>
    <div class="banner"><h1>KU Events — Official Turnout &amp; Attendance Summary</h1><p>Generated on ${escapeHTML(summary.generatedAt)}</p></div>
    <div class="meta">
        <div><strong>Event Title:</strong> ${escapeHTML(summary.title)}</div>
        <div><strong>Date:</strong> ${escapeHTML(summary.date)}</div>
        <div><strong>Time:</strong> ${escapeHTML(summary.time)}</div>
        <div><strong>Venue:</strong> ${escapeHTML(summary.venue)}</div>
        <div><strong>Capacity:</strong> ${escapeHTML(summary.capacity)}</div>
    </div>
    <div class="kpis">
        <div class="kpi"><strong>${escapeHTML(summary.registrations)}</strong><span>Registrations</span></div>
        <div class="kpi"><strong>${escapeHTML(summary.actualAttendance)}</strong><span>Actual Attendance</span></div>
        <div class="kpi"><strong>${escapeHTML(summary.attendancePercentage)}</strong><span>Attendance Rate</span></div>
        <div class="kpi"><strong>${escapeHTML(summary.noShows)}</strong><span>No-Shows</span></div>
    </div>
    <h3>Confirmed Attendees (${checkedInAttendees.length})</h3>
    <table><thead><tr><th>#</th><th>Name</th><th>University ID</th><th>Email</th><th>Check-in Time</th><th>Status</th></tr></thead><tbody>${rowsHtml}</tbody></table>
    </body></html>`;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);
    iframe.contentDocument.open();
    iframe.contentDocument.write(html);
    iframe.contentDocument.close();
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setTimeout(() => iframe.remove(), 1000);
}

function generateTurnoutReportPDF(summary, checkedInAttendees, safeSlug) {
    if (!window.jspdf || typeof window.jspdf.jsPDF !== "function") {
        openPrintFallbackPDF(summary, checkedInAttendees);
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 14;
    const contentWidth = pageWidth - margin * 2;

    const maroon = [0, 40, 86];
    const gold = [248, 216, 27];
    const darkText = [31, 41, 55];
    const mutedText = [107, 114, 128];
    const softBg = [249, 250, 251];
    const borderCol = [229, 231, 235];

    // Header Banner
    doc.setFillColor(...maroon);
    doc.rect(0, 0, pageWidth, 30, "F");
    doc.setFillColor(...gold);
    doc.rect(0, 30, pageWidth, 1.8, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("KU Events — Turnout & Attendance Report", margin, 14);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.text(`Official Administration Summary  |  Generated: ${summary.generatedAt}`, margin, 22);

    // Event Details Box
    let y = 39;
    doc.setFillColor(...softBg);
    doc.setDrawColor(...borderCol);
    doc.roundedRect(margin, y, contentWidth, 34, 2, 2, "FD");

    doc.setTextColor(...maroon);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(String(summary.title).slice(0, 80), margin + 4, y + 7);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...darkText);
    const col2X = margin + contentWidth / 2 + 4;

    doc.text(`Date: ${summary.date}`, margin + 4, y + 15);
    doc.text(`Time: ${summary.time}`, col2X, y + 15);
    doc.text(`Venue: ${String(summary.venue).slice(0, 42)}`, margin + 4, y + 22);
    doc.text(`Capacity: ${summary.capacity} seats`, col2X, y + 22);
    doc.text(`Registrations (Confirmed): ${summary.registrations}`, margin + 4, y + 29);

    // KPI Summary Cards
    y += 41;
    const kpis = [
        { label: "Registrations", value: String(summary.registrations) },
        { label: "Actual Attendance", value: String(summary.actualAttendance) },
        { label: "Attendance Rate", value: String(summary.attendancePercentage) },
        { label: "No-Shows", value: String(summary.noShows) }
    ];
    const gap = 4;
    const cardW = (contentWidth - gap * 3) / 4;
    const cardH = 20;

    kpis.forEach((kpi, i) => {
        const x = margin + i * (cardW + gap);
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(...borderCol);
        doc.roundedRect(x, y, cardW, cardH, 2, 2, "FD");
        doc.setFillColor(...maroon);
        doc.rect(x, y, cardW, 1.5, "F");

        doc.setTextColor(...maroon);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text(kpi.value, x + cardW / 2, y + 10.5, { align: "center" });

        doc.setTextColor(...mutedText);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.text(kpi.label.toUpperCase(), x + cardW / 2, y + 16.5, { align: "center" });
    });

    // Checked-In Attendees Section
    y += cardH + 10;
    doc.setTextColor(...darkText);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(`Confirmed Attendees (${checkedInAttendees.length})`, margin, y);
    const tableBody = checkedInAttendees.length
        ? checkedInAttendees.map((a, idx) => [
            String(idx + 1),
            String(a.name || "—"),
            String(a.universityId || "—"),
            String(a.email || "—"),
            String(a.checkInTime || "—"),
            String(a.status || "—")
        ])
        : [["—", "No confirmed attendees.", "—", "—", "—", "—"]];

    if (typeof doc.autoTable === "function") {
        doc.autoTable({
            startY: y + 4,
            margin: { left: margin, right: margin, bottom: 18 },
            head: [["#", "Full Name", "ID", "Email", "Check-in Time", "Status"]], body: tableBody,
            theme: "grid",
            headStyles: {
                fillColor: maroon,
                textColor: [255, 255, 255],
                fontStyle: "bold",
                fontSize: 9
            },
            bodyStyles: {
                textColor: darkText,
                fontSize: 8.5,
                cellPadding: 3
            },
            alternateRowStyles: {
                fillColor: softBg
            },
            columnStyles: {
                0: { cellWidth: 12, halign: "center" },
                1: { cellWidth: 35 },
                2: { cellWidth: 23 },
                3: { cellWidth: 48 },
                4: { cellWidth: 40 },
                5: { cellWidth: 24, halign: "center" }
            },
            didParseCell: function (data) {
                if (data.section === "body" && data.column.index === 5) {
                    if (data.cell.raw === "Attended") {
                        data.cell.styles.textColor = [22, 163, 74];
                        data.cell.styles.fontStyle = "bold";
                    } else if (data.cell.raw === "Absent") {
                        data.cell.styles.textColor = [220, 38, 38];
                        data.cell.styles.fontStyle = "bold";
                    }
                }
            },
            didDrawPage: () => {
                const pageNum = doc.internal.getNumberOfPages();
                doc.setFont("helvetica", "normal");
                doc.setFontSize(8);
                doc.setTextColor(...mutedText);
                doc.text(
                    `KU Events & Workshop Attendance System  |  Page ${pageNum}`,
                    pageWidth / 2,
                    pageHeight - 8,
                    { align: "center" }
                );
            }
        });
    }

    doc.save(`turnout-report-${safeSlug}.pdf`);
}

async function downloadTurnoutReport(eventId, triggerBtn) {
    const event = allEvents.find(e => Number(e.event_id) === Number(eventId));
    if (!event || !client) return;

    if (!isPastEvent(event)) {
        showToast(t("pastEventRequiredForReport"));
        return;
    }

    const originalText = triggerBtn ? triggerBtn.textContent : "";
    if (triggerBtn) {
        triggerBtn.disabled = true;
        triggerBtn.textContent = t("exportingReport");
    }

    try {
        const [bookingsRes, logsRes, usersRes, attendeesRes, emailsRes] = await Promise.all([
            client
                .from("bookings")
                .select("booking_id, user_id, event_id, status"),
            client
                .from("attendance_logs")
                .select("log_id, booking_id, attendance_status, check_in_time"),
            client
                .from("users")
                .select("user_id, name, university_id"),
            client
                .from("attendee")
                .select("user_id, attendee_type"),
            client
                .rpc("get_event_attendee_emails", { p_event_id: Number(eventId) })
        ]);

        if (bookingsRes.error) throw bookingsRes.error;
        if (logsRes.error) throw logsRes.error;
        if (usersRes.error) throw usersRes.error;
        if (emailsRes.error) {
            console.error("Failed to fetch attendee emails via RPC:", emailsRes.error);
            setMessage(t("reportEmailFetchError"), "error");
            showToast(t("reportEmailFetchError"));
            return;
        }

        const allBookings = bookingsRes.data || [];
        const allBookingsById = new Map(allBookings.map(b => [String(b.booking_id), b]));
        const eventBookings = allBookings.filter(b => Number(b.event_id) === Number(eventId));
        const confirmedBookings = eventBookings.filter(b => b.status === "Confirmed");
        const eventBookingIds = new Set(eventBookings.map(b => String(b.booking_id)));
        const usersById = new Map((usersRes.data || []).map(u => [String(u.user_id), u]));
        const attendeeTypeById = new Map(
            (!attendeesRes.error && Array.isArray(attendeesRes.data) ? attendeesRes.data : [])
                .map(a => [String(a.user_id), a.attendee_type])
        );
        const emailByUserId = new Map(
            (Array.isArray(emailsRes.data) ? emailsRes.data : [])
                .map(row => [String(row.user_id), row.email])
        );

        let invalidOrphanCount = 0;
        const checkedInByBookingId = new Map();

        (logsRes.data || []).forEach(log => {
            const bookingKey = String(log.booking_id ?? "");
            if (!allBookingsById.has(bookingKey)) {
                invalidOrphanCount++;
                return;
            }
            if (!eventBookingIds.has(bookingKey)) {
                return;
            }
            // AC: If attendance_logs.check_in_time is NULL, do not count the booking as checked in
            if (log.check_in_time === null || log.check_in_time === undefined || String(log.check_in_time).trim() === "") {
                return;
            }
            if (!checkedInByBookingId.has(bookingKey)) {
                checkedInByBookingId.set(bookingKey, log);
            }
        });

        const checkedInAttendees = [];

        confirmedBookings.forEach(booking => {
            const bookingKey = String(booking.booking_id);
            const log = checkedInByBookingId.get(bookingKey);

            const userIdKey = String(booking.user_id);
            const user = usersById.get(userIdKey) || {};
            const attendeeType = attendeeTypeById.get(userIdKey) || "";

            const rawUniId = user.university_id;
            const hasUniId =
                rawUniId !== null &&
                rawUniId !== undefined &&
                String(rawUniId).trim() !== "";

            const universityIdDisplay = hasUniId
                ? String(rawUniId).trim()
                : (attendeeType === "Guest" ? "Guest" : "—");

            const rawEmail = emailByUserId.get(userIdKey);

            const resolvedEmail =
                rawEmail && String(rawEmail).trim()
                    ? String(rawEmail).trim()
                    : "—";

            checkedInAttendees.push({
                name: user.name || "—",
                universityId: universityIdDisplay,
                email: resolvedEmail,
                checkInTime: log
                    ? formatCheckInTime(log.check_in_time)
                    : "—",
                status: log ? "Attended" : "Absent"
            });
        });

        const registrations = confirmedBookings.length;
        const actualAttendance = checkedInAttendees.filter(
            a => a.status === "Attended"
        ).length; const noShows = Math.max(0, registrations - actualAttendance);
        const attendancePercentage = registrations > 0
            ? `${((actualAttendance / registrations) * 100).toFixed(1)}%`
            : "0.0%";

        const venueInfo = getVenueDisplay(event.venue_id);
        const summary = {
            title: event.title || "—",
            date: event.event_date || "—",
            time: formatTimeRange(event),
            venue: venueInfo.displayName || "—",
            capacity: event.capacity ?? "—",
            registrations,
            actualAttendance,
            attendancePercentage,
            noShows,
            generatedAt: new Date().toLocaleString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            })
        };

        const safeSlug = String(event.title || "event")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") || `event-${event.event_id}`;

        generateTurnoutReportPDF(summary, checkedInAttendees, safeSlug);

        if (invalidOrphanCount > 0) {
            const warningText = t("invalidAttendanceWarning").replace("{count}", String(invalidOrphanCount));
            setMessage(warningText, "error");
            showToast(warningText);
        } else {
            setMessage("");
            showToast(t("reportDownloaded"));
        }
    } catch (err) {
        console.error("Failed to generate turnout report:", err);
        showToast(t("reportError"));
    } finally {
        if (triggerBtn) {
            triggerBtn.disabled = false;
            triggerBtn.textContent = originalText;
        }
    }
}

/* ===================================
   PRE-EVENT CONFIRMED ROSTER EXPORT (#85)
=================================== */

function escapeCSVCell(value) {
    const str = String(value ?? "");
    return `"${str.replace(/"/g, '""')}"`;
}

function triggerCSVDownload(filename, csvContent) {
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function exportConfirmedRoster(eventId, triggerBtn) {
    setMessage("");

    // AC 3: Validate events.event_id is provided
    if (eventId === undefined || eventId === null || String(eventId).trim() === "") {
        setMessage("eventSelectionRequired", "error");
        showToast(t("eventSelectionRequired"));
        return null;
    }

    const parsedEventId = Number(eventId);
    if (Number.isNaN(parsedEventId) || !Number.isInteger(parsedEventId) || parsedEventId <= 0) {
        setMessage("eventSelectionRequired", "error");
        showToast(t("eventSelectionRequired"));
        return null;
    }

    if (!client) {
        setMessage("unableToConnect", "error");
        return null;
    }

    const originalText = triggerBtn ? triggerBtn.textContent : "";
    if (triggerBtn) {
        triggerBtn.disabled = true;
        triggerBtn.textContent = t("exportingConfirmedRoster");
    }

    try {
        // AC 4: Verify event exists and is owned by the signed-in coordinator
        const { data: targetEvent, error: eventErr } = await client
            .from("events")
            .select("event_id, title, event_date, start_time, end_time, capacity, coordinator_id, venue_id")
            .eq("event_id", parsedEventId)
            .maybeSingle();

        if (eventErr) throw eventErr;

        const coordId = coordinatorRecord?.coordinator_id;
        const userId = currentUser?.id;
        const isOwner = Boolean(
            targetEvent &&
            ((coordId && String(targetEvent.coordinator_id) === String(coordId)) ||
             (userId && String(targetEvent.coordinator_id) === String(userId)))
        );

        if (!targetEvent || !isOwner) {
            setMessage("eventNotFound", "error");
            showToast(t("eventNotFound"));
            return null;
        }

        // AC 2: Fetch confirmed bookings along with attendee names, university IDs, and emails
        const [bookingsRes, usersRes, attendeesRes, emailsRes] = await Promise.all([
            client
                .from("bookings")
                .select("booking_id, user_id, event_id, booking_date, status")
                .eq("event_id", parsedEventId)
                .eq("status", "Confirmed")
                .order("booking_date", { ascending: true }),
            client
                .from("users")
                .select("user_id, name, university_id"),
            client
                .from("attendee")
                .select("user_id, attendee_type"),
            client
                .rpc("get_event_attendee_emails", { p_event_id: parsedEventId })
        ]);

        if (bookingsRes.error) throw bookingsRes.error;
        if (usersRes.error) throw usersRes.error;
        if (emailsRes.error) {
            console.error("Failed to fetch attendee emails via RPC:", emailsRes.error);
            setMessage("rosterEmailFetchError", "error");
            showToast(t("rosterEmailFetchError"));
            return null;
        }

        const confirmedBookings = (bookingsRes.data || []).filter(
            b => Number(b.event_id) === parsedEventId && b.status === "Confirmed"
        );
        const usersById = new Map((usersRes.data || []).map(u => [String(u.user_id), u]));
        const attendeeTypeById = new Map(
            (!attendeesRes?.error && Array.isArray(attendeesRes?.data) ? attendeesRes.data : [])
                .map(a => [String(a.user_id), a.attendee_type])
        );
        const emailByUserId = new Map(
            (Array.isArray(emailsRes.data) ? emailsRes.data : [])
                .map(row => [String(row.user_id), row.email])
        );

        const rosterRows = confirmedBookings.map((booking, index) => {
            const userIdKey = String(booking.user_id);
            const user = usersById.get(userIdKey) || {};
            const attendeeType = attendeeTypeById.get(userIdKey) || "";

            const rawUniId = user.university_id;
            const hasUniId =
                rawUniId !== null &&
                rawUniId !== undefined &&
                String(rawUniId).trim() !== "";

            const universityIdDisplay = hasUniId
                ? String(rawUniId).trim()
                : (attendeeType === "Guest" ? "Guest" : "—");

            const rawEmail = emailByUserId.get(userIdKey);
            const resolvedEmail =
                rawEmail && String(rawEmail).trim()
                    ? String(rawEmail).trim()
                    : "—";

            return {
                index: index + 1,
                name: user.name && String(user.name).trim() ? String(user.name).trim() : "—",
                universityId: universityIdDisplay,
                email: resolvedEmail,
                status: "Confirmed"
            };
        });

        const header = ["#", "Attendee Name", "University ID", "Email", "Booking Status"];
        const csvLines = [
            header.map(escapeCSVCell).join(","),
            ...rosterRows.map(row =>
                [row.index, row.name, row.universityId, row.email, row.status]
                    .map(escapeCSVCell)
                    .join(",")
            )
        ];
        const csvContent = csvLines.join("\r\n");

        const safeSlug = String(targetEvent.title || "event")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") || `event-${targetEvent.event_id}`;
        const filename = `confirmed-roster-${safeSlug}.csv`;

        triggerCSVDownload(filename, csvContent);
        showToast(t("confirmedRosterDownloaded"));

        return { filename, csvContent, rows: rosterRows };
    } catch (err) {
        console.error("Failed to export confirmed roster:", err);
        setMessage("confirmedRosterError", "error");
        showToast(t("confirmedRosterError"));
        return null;
    } finally {
        if (triggerBtn) {
            triggerBtn.disabled = false;
            triggerBtn.textContent = originalText;
        }
    }
}

window.exportConfirmedRoster = exportConfirmedRoster;

function updateStatsAndCounts() {
    const total = allEvents.length;
    let upcomingCount = 0;
    let pastCount = 0;

    let totalConfirmed = 0;
    let totalWaitlisted = 0;
    let totalCapacity = 0;

    allEvents.forEach(event => {
        if (isPastEvent(event)) {
            pastCount++;
        } else {
            upcomingCount++;
        }

        const evId = Number(event.event_id);
        const bookingStats = eventBookingsMap.get(evId) || { confirmed: 0, waitlisted: 0 };
        totalConfirmed += bookingStats.confirmed;
        totalWaitlisted += bookingStats.waitlisted;
        totalCapacity += Number(event.capacity) || 0;
    });

    const statTotal = $("stat-total");
    const statConfirmed = $("stat-confirmed");
    const statWaitlisted = $("stat-waitlisted");
    const statCapacity = $("stat-capacity");
    const statUpcoming = $("stat-upcoming");
    const statPast = $("stat-past");

    if (statTotal) statTotal.textContent = total;
    if (statConfirmed) statConfirmed.textContent = totalConfirmed;
    if (statWaitlisted) statWaitlisted.textContent = totalWaitlisted;
    if (statCapacity) statCapacity.textContent = totalCapacity;
    if (statUpcoming) statUpcoming.textContent = upcomingCount;
    if (statPast) statPast.textContent = pastCount;

    const countAll = $("count-all");
    const countUpcoming = $("count-upcoming");
    const countPast = $("count-past");

    if (countAll) countAll.textContent = total;
    if (countUpcoming) countUpcoming.textContent = upcomingCount;
    if (countPast) countPast.textContent = pastCount;
}

function getFilteredEvents() {
    return allEvents.filter(event => {
        const isPast = isPastEvent(event);
        if (timingFilter === "upcoming" && isPast) return false;
        if (timingFilter === "past" && !isPast) return false;

        if (typeFilter !== "all") {
            const evType = String(event.event_type || "").trim().toLowerCase();
            if (evType !== typeFilter.toLowerCase()) return false;
        }

        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            const title = String(event.title || "").toLowerCase();
            const type = String(event.event_type || "").toLowerCase();
            const desc = String(event.description || "").toLowerCase();
            const venue = getVenueDisplay(event.venue_id).displayName.toLowerCase();

            if (!title.includes(q) && !type.includes(q) && !desc.includes(q) && !venue.includes(q)) {
                return false;
            }
        }

        return true;
    });
}

function renderEvents() {
    const grid = $("events-grid");
    if (!grid) return;

    updateStatsAndCounts();

    if (allEvents.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" id="empty-state-msg">
                <p class="empty-state-message">${escapeHTML(t("noEventsFound"))}</p>
                <a href="create-event.html" class="btn btn-gold create-event-cta" id="create-event-cta" data-i18n="createEvent">
                    ${escapeHTML(t("createEvent"))}
                </a>
            </div>
        `;
        return;
    }

    const filtered = getFilteredEvents();

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" id="empty-state-filtered">
                <p class="empty-state-message">${escapeHTML(t("noFilteredEvents"))}</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(event => {
        // If this event is currently being edited, render the inline form
        if (Number(event.event_id) === editingEventId) {
            const venueOptions = (venuesList || []).map(venue => {
                const isSelected = Number(event.venue_id) === Number(venue.venue_id);
                const loc = venue.location ? ` — ${venue.location}` : "";
                const cap = venue.room_capacity ? ` (${t("capacityLabel")}: ${venue.room_capacity})` : "";
                return `<option value="${escapeHTML(venue.venue_id)}" ${isSelected ? "selected" : ""}>${escapeHTML(venue.venue_name)}${escapeHTML(loc)}${escapeHTML(cap)}</option>`;
            }).join("");

            return `
                <article class="coordinator-card editing" data-event-id="${escapeHTML(event.event_id)}">
                    <div class="edit-card-header">
                        <span class="status-badge status-upcoming">${escapeHTML(t("editEventHeading"))}</span>
                        <button type="button" class="icon-btn cancel-edit-x-btn" aria-label="${escapeHTML(t("cancel"))}" data-event-id="${escapeHTML(event.event_id)}">✕</button>
                    </div>

                    <form class="inline-edit-form" data-event-id="${escapeHTML(event.event_id)}" novalidate>
                        <div class="edit-form-field">
                            <label for="edit-title-${event.event_id}">${escapeHTML(t("eventTitle"))} *</label>
                            <input type="text" id="edit-title-${event.event_id}" name="title" value="${escapeHTML(event.title || "")}" maxlength="150" required>
                        </div>

                        <div class="edit-form-field">
                            <label for="edit-desc-${event.event_id}">${escapeHTML(t("descriptionHeading"))}</label>
                            <textarea id="edit-desc-${event.event_id}" name="description" rows="3" maxlength="500">${escapeHTML(event.description || "")}</textarea>
                        </div>

                        <div class="edit-form-row">
                            <div class="edit-form-field">
                                <label for="edit-type-${event.event_id}">${escapeHTML(t("eventType"))} *</label>
                                <select id="edit-type-${event.event_id}" name="event_type" required>
                                    <option value="">${escapeHTML(t("selectType"))}</option>
                                    <option value="Play" ${event.event_type === "Play" ? "selected" : ""}>${escapeHTML(t("typePlay"))}</option>
                                    <option value="Workshop" ${event.event_type === "Workshop" ? "selected" : ""}>${escapeHTML(t("typeWorkshop"))}</option>
                                    <option value="Seminar" ${event.event_type === "Seminar" ? "selected" : ""}>${escapeHTML(t("typeSeminar"))}</option>
                                </select>
                            </div>

                            <div class="edit-form-field">
                                <label for="edit-date-${event.event_id}">${escapeHTML(t("dateLabel"))} *</label>
                                <input type="date" id="edit-date-${event.event_id}" name="event_date" value="${escapeHTML(event.event_date || "")}" required>
                            </div>
                        </div>

                        <div class="edit-form-row">
                            <div class="edit-form-field">
                                <label for="edit-start-${event.event_id}">${escapeHTML(t("startTime"))} *</label>
                                <input type="time" id="edit-start-${event.event_id}" name="start_time" value="${escapeHTML(String(event.start_time || "").slice(0, 5))}" required>
                            </div>

                            <div class="edit-form-field">
                                <label for="edit-end-${event.event_id}">${escapeHTML(t("endTime"))} *</label>
                                <input type="time" id="edit-end-${event.event_id}" name="end_time" value="${escapeHTML(String(event.end_time || "").slice(0, 5))}" required>
                            </div>
                        </div>

                        <div class="edit-form-field">
                            <label for="edit-venue-${event.event_id}">${escapeHTML(t("venueLabel"))} *</label>
                            <select id="edit-venue-${event.event_id}" name="venue_id" required>
                                <option value="">${escapeHTML(t("selectVenue"))}</option>
                                ${venueOptions}
                            </select>
                        </div>

                        <div class="edit-form-field">
                            <label for="edit-capacity-${event.event_id}">${escapeHTML(t("capacityLabel"))} *</label>
                            <input type="number" id="edit-capacity-${event.event_id}" name="capacity" value="${escapeHTML(event.capacity ?? "")}" min="1" step="1" required>
                        </div>

                        <p class="edit-error-msg" id="edit-error-${event.event_id}" role="alert" aria-live="polite" style="display:none;"></p>

                        <div class="edit-form-actions">
                            <button type="button" class="btn btn-outline cancel-edit-btn" data-event-id="${escapeHTML(event.event_id)}">
                                ${escapeHTML(t("cancel"))}
                            </button>
                            <button type="submit" class="btn btn-gold save-edit-btn">
                                ${escapeHTML(t("saveChanges"))}
                            </button>
                        </div>
                    </form>
                </article>
            `;
        }

        const isPast = isPastEvent(event);
        const venueInfo = getVenueDisplay(event.venue_id);
        const descInfo = getDescriptionDisplay(event.description);
        const statusClass = isPast ? "status-past" : "status-upcoming";
        const statusLabel = isPast ? t("past") : t("upcoming");
        const cardPastClass = isPast ? "card-past" : "";

        const evId = Number(event.event_id);
        const bookingStats = eventBookingsMap.get(evId) || { confirmed: 0, waitlisted: 0 };
        const confirmedCount = bookingStats.confirmed;
        const waitlistedCount = bookingStats.waitlisted;
        const totalCap = Number(event.capacity) || 0;
        const remainingSeats = Math.max(0, totalCap - confirmedCount);

        return `
            <article class="coordinator-card ${cardPastClass}" data-event-id="${escapeHTML(event.event_id)}">
                <div class="card-top-row">
                    <span class="event-type">${escapeHTML(event.event_type || t("events"))}</span>
                    <span class="status-badge ${statusClass}">${escapeHTML(statusLabel)}</span>
                </div>

                <h3>${escapeHTML(event.title)}</h3>

                <div class="card-meta-list">
                    <div class="card-meta-item">
                        <span class="meta-icon" aria-hidden="true">📅</span>
                        <span>${escapeHTML(formatDate(event.event_date))}</span>
                    </div>

                    <div class="card-meta-item">
                        <span class="meta-icon" aria-hidden="true">🕒</span>
                        <span>${escapeHTML(formatTimeRange(event))}</span>
                    </div>

                    <div class="card-meta-item ${venueInfo.isUnavailable ? "venue-missing" : ""}">
                        <span class="meta-icon" aria-hidden="true">📍</span>
                        <span>${escapeHTML(venueInfo.displayName)}</span>
                    </div>
                </div>

                <p class="card-description ${descInfo.isMissing ? "missing-desc" : ""}">
                    ${escapeHTML(descInfo.text)}
                </p>

                <div class="card-metrics-grid" aria-label="Event booking and capacity metrics">
                    <div class="metric-badge metric-confirmed">
                        <span class="metric-label">${escapeHTML(t("confirmed"))}</span>
                        <span class="metric-value" data-metric="confirmed">${escapeHTML(confirmedCount)}</span>
                    </div>
                    <div class="metric-badge metric-waitlisted">
                        <span class="metric-label">${escapeHTML(t("waitlisted"))}</span>
                        <span class="metric-value" data-metric="waitlisted">${escapeHTML(waitlistedCount)}</span>
                    </div>
                    <div class="metric-badge metric-remaining">
                        <span class="metric-label">${escapeHTML(t("remainingSeats"))}</span>
                        <span class="metric-value" data-metric="remaining">${escapeHTML(remainingSeats)}</span>
                    </div>
                    <div class="metric-badge metric-capacity">
                        <span class="metric-label">${escapeHTML(t("totalCapacity"))}</span>
                        <span class="metric-value" data-metric="capacity">${escapeHTML(totalCap)}</span>
                    </div>
                </div>

                <div class="card-footer">
                    <span class="capacity-indicator">
                        👥 ${escapeHTML(event.capacity || "—")} ${escapeHTML(t("seats"))}
                    </span>

                    <div class="card-buttons">
                        ${!isPast ? `
                            <button type="button" class="btn btn-gold export-roster-btn" data-event-id="${escapeHTML(event.event_id)}">
                                ${escapeHTML(t("exportConfirmedRoster"))}
                            </button>
                        ` : `
                            <button type="button" class="btn btn-gold export-report-btn" data-event-id="${escapeHTML(event.event_id)}">
                                ${escapeHTML(t("downloadTurnoutReport"))}
                            </button>
                        `}
                        <button type="button" class="btn btn-outline view-details-btn" data-event-id="${escapeHTML(event.event_id)}">
                            ${escapeHTML(t("viewDetails"))}
                        </button>
                        <button type="button" class="btn btn-gold edit-event-btn" data-event-id="${escapeHTML(event.event_id)}">
                            ${escapeHTML(t("edit"))}
                        </button>
                    </div>
                </div>
            </article>
        `;
    }).join("");

    grid.querySelectorAll(".export-roster-btn").forEach(button => {
        button.addEventListener("click", event => {
            event.stopPropagation();
            const eventId = Number(button.dataset.eventId);
            exportConfirmedRoster(eventId, button);
        });
    });

    grid.querySelectorAll(".export-report-btn").forEach(button => {
        button.addEventListener("click", event => {
            event.stopPropagation();
            const eventId = Number(button.dataset.eventId);
            downloadTurnoutReport(eventId, button);
        });
    });

    grid.querySelectorAll(".view-details-btn").forEach(button => {
        button.addEventListener("click", event => {
            event.stopPropagation();
            const eventId = Number(button.dataset.eventId);
            const targetEvent = allEvents.find(e => Number(e.event_id) === eventId);
            if (targetEvent) openEventModal(targetEvent);
        });
    });

    grid.querySelectorAll(".edit-event-btn").forEach(button => {
        button.addEventListener("click", event => {
            event.stopPropagation();
            const eventId = Number(button.dataset.eventId);
            startEditingEvent(eventId);
        });
    });

    grid.querySelectorAll(".cancel-edit-btn, .cancel-edit-x-btn").forEach(button => {
        button.addEventListener("click", event => {
            event.stopPropagation();
            cancelEditingEvent();
        });
    });

    grid.querySelectorAll(".inline-edit-form").forEach(form => {
        form.addEventListener("submit", event => {
            event.preventDefault();
            const eventId = Number(form.dataset.eventId);
            saveEvent(eventId, form);
        });
    });

    grid.querySelectorAll(".coordinator-card").forEach(card => {
        card.addEventListener("click", event => {
            if (card.classList.contains("editing")) return;
            if (event.target.closest("button, a, input, select, textarea, form")) return;
            const eventId = Number(card.dataset.eventId);
            const targetEvent = allEvents.find(e => Number(e.event_id) === eventId);
            if (targetEvent) openEventModal(targetEvent);
        });
    });
}

function startEditingEvent(eventId) {
    editingEventId = Number(eventId);
    setMessage("");
    renderEvents();
    const card = document.querySelector(`.coordinator-card[data-event-id="${eventId}"]`);
    if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        const titleInput = card.querySelector('input[name="title"]');
        if (titleInput) titleInput.focus();
    }
}

function cancelEditingEvent() {
    editingEventId = null;
    setMessage("");
    renderEvents();
}

async function checkEventOverlap(eventId, eventDate, startTime, endTime, venueId) {
    const formattedStart = startTime.length === 5 ? startTime + ":00" : startTime;
    const formattedEnd = endTime.length === 5 ? endTime + ":00" : endTime;

    const { data, error } = await client
        .from("events")
        .select("event_id")
        .eq("event_date", eventDate)
        .eq("venue_id", venueId)
        .neq("event_id", eventId)
        .lt("start_time", formattedEnd)
        .gt("end_time", formattedStart)
        .limit(1);

    if (error) throw error;
    return Boolean(data && data.length > 0);
}

async function saveEvent(eventId, formElement) {
    const errorEl = formElement.querySelector(".edit-error-msg");
    const submitBtn = formElement.querySelector(".save-edit-btn");

    function displayError(msg) {
        if (errorEl) {
            errorEl.textContent = msg;
            errorEl.style.display = "block";
            errorEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
        setMessage(msg, "error");
        if (submitBtn) submitBtn.disabled = false;
    }

    if (errorEl) {
        errorEl.textContent = "";
        errorEl.style.display = "none";
    }
    setMessage("");

    const formData = new FormData(formElement);
    const title = formData.get("title") ?? "";
    const description = (formData.get("description") ?? "").trim();
    const eventType = formData.get("event_type") ?? "";
    const eventDate = formData.get("event_date") ?? "";
    const startTime = formData.get("start_time") ?? "";
    const endTime = formData.get("end_time") ?? "";
    const venueId = formData.get("venue_id") ?? "";
    const rawCapacity = formData.get("capacity");

    // AC 3: Title validation
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
        displayError("Event title cannot be empty.");
        return;
    }
    if (trimmedTitle.length > 150) {
        displayError("Event title cannot exceed 150 characters.");
        return;
    }

    // AC 3: Event type validation
    if (!eventType || !eventType.trim()) {
        displayError("Please select an event type.");
        return;
    }
    const validTypes = ["Play", "Workshop", "Seminar"];
    if (!validTypes.includes(eventType)) {
        displayError("Invalid event type selected.");
        return;
    }

    // AC 4: Date validation
    if (!eventDate || !eventDate.trim()) {
        displayError("Event date is required.");
        return;
    }
    const now = new Date();
    const currentDate = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");
    if (eventDate < currentDate) {
        displayError("Event date cannot be in the past.");
        return;
    }

    // AC 4: Time validation
    if (!startTime || !startTime.trim() || !endTime || !endTime.trim()) {
        displayError("Start time and end time are required.");
        return;
    }
    const startStr = startTime.trim().slice(0, 5);
    const endStr = endTime.trim().slice(0, 5);
    if (endStr <= startStr) {
        displayError("End time must be after start time.");
        return;
    }

    // AC 6: Venue selection
    if (!venueId || String(venueId).trim() === "") {
        displayError("Please select a venue.");
        return;
    }

    // AC 5: Capacity validation
    if (rawCapacity === undefined || rawCapacity === null || String(rawCapacity).trim() === "") {
        displayError("Capacity is required.");
        return;
    }
    const capacityNum = Number(rawCapacity);
    if (isNaN(capacityNum) || !Number.isInteger(capacityNum) || capacityNum <= 0) {
        displayError("Capacity must be a positive whole number.");
        return;
    }

    const selectedVenue = venueMap.get(Number(venueId));
    if (selectedVenue && selectedVenue.room_capacity !== undefined && selectedVenue.room_capacity !== null) {
        if (capacityNum > selectedVenue.room_capacity) {
            displayError("Event capacity cannot exceed venue room capacity.");
            return;
        }
    }

    if (submitBtn) submitBtn.disabled = true;

    try {
        // Confirmed reservations check
        const { data: bookingsData, count: confirmedCount, error: bookingErr } = await client
            .from("bookings")
            .select("booking_id", { count: "exact" })
            .eq("event_id", eventId)
            .eq("status", "Confirmed");

        if (bookingErr) {
            console.warn("Could not check confirmed reservations:", bookingErr);
        } else {
            const confirmedTotal = typeof confirmedCount === "number" ? confirmedCount : (bookingsData?.length || 0);
            if (capacityNum < confirmedTotal) {
                displayError("New capacity cannot be lower than current confirmed reservations.");
                return;
            }
        }

        // AC 6: Overlap check
        const hasOverlap = await checkEventOverlap(eventId, eventDate, startStr, endStr, Number(venueId));
        if (hasOverlap) {
            displayError("The selected venue already has an overlapping event during this time.");
            return;
        }

        // AC 2: Update database
        const { error: updateError } = await client
            .from("events")
            .update({
                title: trimmedTitle,
                description: description || null,
                event_type: eventType,
                event_date: eventDate,
                start_time: startTime.length === 5 ? startTime + ":00" : startTime,
                end_time: endTime.length === 5 ? endTime + ":00" : endTime,
                capacity: capacityNum,
                venue_id: Number(venueId)
            })
            .eq("event_id", eventId);

        if (updateError) {
            console.error("Database update error:", updateError);
            if (updateError.code === "23P01" || (updateError.message && updateError.message.toLowerCase().includes("overlap"))) {
                displayError("The selected venue already has an overlapping event during this time.");
                return;
            }
            if (updateError.message && updateError.message.includes("Event capacity cannot exceed venue room capacity")) {
                displayError("Event capacity cannot exceed venue room capacity.");
                return;
            }
            displayError(updateError.message || "Failed to update event.");
            return;
        }

        editingEventId = null;
        setMessage("Event updated successfully.", "success");
        showToast(t("eventUpdatedSuccess") || "Event updated successfully.");
        await loadAllEvents();
    } catch (err) {
        console.error("Error saving event:", err);
        displayError(err.message || "An unexpected error occurred.");
    } finally {
        if (submitBtn) submitBtn.disabled = false;
    }
}

/* ===================================
   EVENT DETAILS MODAL (AC 4)
=================================== */

function openEventModal(event) {
    if (!event) return;

    currentModalEvent = event;
    lastFocusedElement = document.activeElement;

    const isPast = isPastEvent(event);
    const venueInfo = getVenueDisplay(event.venue_id);
    const descInfo = getDescriptionDisplay(event.description);

    $("modal-type").textContent = event.event_type || t("events");
    const statusElem = $("modal-status");
    statusElem.textContent = isPast ? t("past") : t("upcoming");
    statusElem.className = `status-badge ${isPast ? "status-past" : "status-upcoming"}`;

    $("modal-title").textContent = event.title || "—";
    $("modal-date").textContent = formatDate(event.event_date);
    $("modal-time").textContent = formatTimeRange(event);
    $("modal-venue").textContent = venueInfo.displayName;

    const capacityText = venueInfo.roomCapacity
        ? `${event.capacity || "—"} / max ${venueInfo.roomCapacity} ${t("seats")}`
        : `${event.capacity || "—"} ${t("seats")}`;
    $("modal-capacity").textContent = capacityText;

    const descElem = $("modal-description");
    descElem.textContent = descInfo.text;
    descElem.className = descInfo.isMissing ? "missing-desc" : "";

    const gcalBtn = $("modal-gcal");
    if (!isPast && event.event_date && event.start_time && event.end_time) {
        const ymd = String(event.event_date).replace(/-/g, "");
        const start = String(event.start_time).slice(0, 5).replace(":", "");
        const end = String(event.end_time).slice(0, 5).replace(":", "");

        if (/^\d{8}$/.test(ymd)) {
            const params = new URLSearchParams({
                action: "TEMPLATE",
                text: `[KU] ${event.title || "Event"}`,
                dates: `${ymd}T${start}00/${ymd}T${end}00`,
                details: event.description || "",
                location: venueInfo.displayName || ""
            });
            gcalBtn.href = `https://calendar.google.com/calendar/render?${params}`;
            gcalBtn.hidden = false;
        } else {
            gcalBtn.hidden = true;
        }
    } else {
        gcalBtn.hidden = true;
    }

    const exportRosterBtn = $("modal-export-roster-btn");
    if (exportRosterBtn) {
        exportRosterBtn.hidden = isPast;
    }

    const exportBtn = $("modal-export-report-btn");
    if (exportBtn) {
        exportBtn.hidden = !isPast;
    }

    $("event-modal").hidden = false;
    document.body.style.overflow = "hidden";
    $("modal-close").focus();
}

function closeEventModal() {
    $("event-modal").hidden = true;
    document.body.style.overflow = "";

    if (lastFocusedElement) {
        lastFocusedElement.focus();
        lastFocusedElement = null;
    }
}

function initializeDialog() {
    $("modal-close").addEventListener("click", closeEventModal);
    $("modal-close-btn").addEventListener("click", closeEventModal);

    const editBtn = $("modal-edit-btn");
    if (editBtn) {
        editBtn.addEventListener("click", () => {
            const ev = currentModalEvent;
            closeEventModal();
            if (ev) {
                startEditingEvent(ev.event_id);
            }
        });
    }

    const modalExportRosterBtn = $("modal-export-roster-btn");
    if (modalExportRosterBtn) {
        modalExportRosterBtn.addEventListener("click", () => {
            if (currentModalEvent) {
                exportConfirmedRoster(currentModalEvent.event_id, modalExportRosterBtn);
            }
        });
    }

    const modalExportBtn = $("modal-export-report-btn");
    if (modalExportBtn) {
        modalExportBtn.addEventListener("click", () => {
            if (currentModalEvent) {
                downloadTurnoutReport(currentModalEvent.event_id, modalExportBtn);
            }
        });
    }

    $("event-modal").addEventListener("click", event => {
        if (event.target === $("event-modal")) {
            closeEventModal();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !$("event-modal").hidden) {
            closeEventModal();
        }
    });
}

/* ===================================
   LANGUAGE & THEME HANDLING
=================================== */

function setTheme(theme) {
    const value = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = value;
    localStorage.setItem("auk-theme", value);

    const themeToggle = $("theme-toggle");
    if (themeToggle) {
        themeToggle.innerHTML = value === "dark" ? '<svg class="theme-icon-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>' : '<svg class="theme-icon-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
    }
}

function setLanguage(language) {
    const value = language === "ar" ? "ar" : "en";
    document.documentElement.lang = value;
    document.documentElement.dir = value === "ar" ? "rtl" : "ltr";
    localStorage.setItem("auk-language", value);

    document.querySelectorAll("[data-i18n]").forEach(element => {
        const key = element.dataset.i18n;
        if (translations[value]?.[key]) {
            element.textContent = translations[value][key];
        }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
        const key = element.dataset.i18nPlaceholder;
        if (translations[value]?.[key]) {
            element.placeholder = translations[value][key];
        }
    });

    const langToggle = $("language-toggle");
    if (langToggle) {
        langToggle.textContent = value === "ar" ? "English" : "العربية";
    }

    const currentYear = $("current-year");
    if (currentYear) currentYear.textContent = new Date().getFullYear();

    const accessMsg = $("access-message");
    if (accessMsg && accessMsg.dataset.i18nKey) {
        accessMsg.textContent = t(accessMsg.dataset.i18nKey);
    }

    if (isCoordinator) {
        renderEvents();
    }
}

/* ===================================
   NAVIGATION & CONTROLS
=================================== */

function closeMenu() {
    const navLinks = $("nav-links");
    const menuToggle = $("menu-toggle");
    if (navLinks) navLinks.classList.remove("open");
    if (menuToggle && menuToggle.dataset.mobileMenuInitialized !== "true") {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "☰";
    }
}

function initializeNavigation() {
    document.addEventListener("click", event => {
        if (!event.target.closest("nav")) closeMenu();
    });

    const currentTheme = document.documentElement.dataset.theme || "light";
    const themeToggle = $("theme-toggle");
    if (themeToggle) {
        themeToggle.innerHTML = currentTheme === "dark" ? '<svg class="theme-icon-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>' : '<svg class="theme-icon-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
        themeToggle.addEventListener("click", () => {
            setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
        });
    }

    const langToggle = $("language-toggle");
    if (langToggle) {
        langToggle.addEventListener("click", () => {
            setLanguage(document.documentElement.lang === "ar" ? "en" : "ar");
        });
    }

    const signoutBtn = $("signout-btn");
    if (signoutBtn) {
        signoutBtn.addEventListener("click", async () => {
            if (client) await client.auth.signOut();
            window.location.assign("home.html");
        });
    }
}

function initializeControls() {
    const tabs = [
        { id: "tab-all", filter: "all" },
        { id: "tab-upcoming", filter: "upcoming" },
        { id: "tab-past", filter: "past" }
    ];

    tabs.forEach(({ id, filter }) => {
        const tab = $(id);
        if (tab) {
            tab.addEventListener("click", () => {
                tabs.forEach(tItem => {
                    const btn = $(tItem.id);
                    if (btn) {
                        btn.classList.remove("active");
                        btn.setAttribute("aria-selected", "false");
                    }
                });
                tab.classList.add("active");
                tab.setAttribute("aria-selected", "true");
                timingFilter = filter;
                renderEvents();
            });
        }
    });

    const searchInput = $("event-search");
    if (searchInput) {
        searchInput.addEventListener("input", event => {
            searchQuery = event.target.value.trim();
            renderEvents();
        });
    }

    const typeSelect = $("type-filter");
    if (typeSelect) {
        typeSelect.addEventListener("change", event => {
            typeFilter = event.target.value;
            renderEvents();
        });
    }
}

/* ===================================
   DATA LOADING (SUPABASE)
=================================== */

async function loadVenues() {
    try {
        const { data, error } = await client
            .from("venues")
            .select("venue_id, venue_name, location, room_capacity")
            .order("venue_name", { ascending: true });

        if (!error && data) {
            venuesList = data;
            venueMap = new Map(data.map(v => [Number(v.venue_id), v]));
        }
    } catch (e) {
        console.warn("Venues loading error:", e);
    }
}

async function loadAllEvents() {
    try {
        await loadVenues();

        const coordId = coordinatorRecord?.coordinator_id;
        const userId = currentUser?.id;

        let query = client
            .from("events")
            .select("event_id, title, description, event_type, event_date, start_time, end_time, capacity, coordinator_id, venue_id")
            .order("event_date", { ascending: false })
            .order("start_time", { ascending: false });

        if (coordId && userId && String(coordId) !== String(userId)) {
            query = query.or(`coordinator_id.eq.${coordId},coordinator_id.eq.${userId}`);
        } else {
            const filterId = coordId || userId;
            if (filterId) {
                query = query.eq("coordinator_id", filterId);
            }
        }

        const { data, error } = await query;

        if (error) throw error;

        allEvents = (data || []).filter(e => {
            if (!coordId && !userId) return false;
            return (
                (coordId && String(e.coordinator_id) === String(coordId)) ||
                (userId && String(e.coordinator_id) === String(userId))
            );
        });

        await loadBookings();

        renderEvents();
    } catch (error) {
        console.error("Failed to load events:", error);
        allEvents = [];
        const grid = $("events-grid");
        if (grid) {
            grid.innerHTML = `
                <div class="empty-state">
                    ${escapeHTML(t("errorLoading"))}
                </div>
            `;
        }
    }
}

/* ===================================
   INITIALIZATION
=================================== */

async function initialize() {
    initializeNavigation();
    initializeControls();
    initializeDialog();

    const initialLang = document.documentElement.lang || "en";
    setLanguage(initialLang);

    client = window.aukDb || (window.supabase && typeof window.supabase.createClient === "function"
        ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
        : null);

    if (!client) {
        setMessage("unableToConnect", "error");
        return;
    }

    window.aukDb = client;

    const { data, error } = await client.auth.getSession();
    if (error) {
        console.error("Session check error:", error);
        setMessage("unableToConnect", "error");
        return;
    }

    if (!data.session?.user) {
        setMessage("pleaseSignIn", "error");
        return;
    }

    currentUser = data.session.user;

    const { data: coordinator, error: coordinatorError } = await client
        .from("coordinator")
        .select("*")
        .eq("user_id", currentUser.id)
        .maybeSingle();

    if (coordinatorError) {
        console.error("Coordinator check error:", coordinatorError);
        setMessage("unableToVerify", "error");
        return;
    }

    if (!coordinator) {
        setMessage("onlyCoordinators", "error");
        return;
    }

    try {
        sessionStorage.setItem("auk_role_" + currentUser.id, "Coordinator");
    } catch { }

    coordinatorRecord = coordinator;
    isCoordinator = true;
    setMessage("");

    const badge = $("coordinator-badge");
    if (badge) badge.hidden = false;

    const signoutBtn = $("signout-btn");
    if (signoutBtn) signoutBtn.hidden = false;

    const createEventBtn = $("create-event-btn");
    if (createEventBtn) createEventBtn.hidden = false;

    const createVenueBtn = $("create-venue-btn");
    if (createVenueBtn) createVenueBtn.hidden = false;

    const venuesLink = $("venues-link");
    if (venuesLink) venuesLink.hidden = false;

    const content = $("coordinator-content");
    if (content) content.hidden = false;

    await loadAllEvents();

    if (client && typeof client.channel === "function") {
        try {
            client.channel("public-coordinator-dashboard-sync")
                .on(
                    "postgres_changes",
                    { event: "*", schema: "public", table: "bookings" },
                    async () => {
                        await loadBookings();
                        renderEvents();
                    }
                )
                .on(
                    "postgres_changes",
                    { event: "*", schema: "public", table: "events" },
                    async () => {
                        await loadAllEvents();
                    }
                )
                .subscribe();
        } catch (realtimeErr) {
            console.warn("Realtime coordinator subscription unavailable:", realtimeErr);
        }
    }

    window.addEventListener("focus", async () => {
        if (isCoordinator) {
            await loadBookings();
            renderEvents();
        }
    });
}

initialize();
