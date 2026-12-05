"use strict";

(function () {
    const SUPABASE_URL =
        window.SUPABASE_URL || "https://abhtxsufvhlixtqgcivk.supabase.co";

    const SUPABASE_ANON_KEY =
        window.SUPABASE_ANON_KEY ||
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiaHR4c3VmdmhsaXh0cWdjaXZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA5NTUyMjQsImV4cCI6MjEwNjUzMTIyNH0.jw38FYru71ZH7O_maPl5Ceaict38kzEi9NuGUBE2pJU";

    const $ = id => document.getElementById(id);

    let client = null;
    let currentUser = null;
    let currentEventId = null;
    let currentEvent = null;
    let isPastEventMode = false;
    let rosterRecords = [];
    let activeFilter = "all";
    let highlightedBookingId = null;
    let selectedWaitlistBookingId = null;
    let editingBookingId = null;
    let toastTimeout = null;

    const translations = {
        en: {
            organizer: "Organizer",
            backToDashboard: "← Back to Organizer Dashboard",
            rosterEyebrow: "DOOR CHECK-IN ROSTER",
            rosterHeading: "Event Check-in Roster",
            rosterSubtitle: "Look up registered attendees and mark them present at the door.",
            historyEyebrow: "EVENT CHECK-IN HISTORY",
            historyHeading: "Check-in History",
            historySubtitle: "Review recorded attendance activity and timestamps for this past event.",
            statCheckedIn: "Checked In (Live Turnout)",
            statConfirmedTotal: "Confirmed Attendees",
            statWaitlistedTotal: "Waitlisted",
            filterAll: "All",
            filterConfirmed: "Confirmed",
            filterWaitlisted: "Waitlisted",
            searchPlaceholder: "Search by attendee name or university ID...",
            searchUniversityIdPlaceholder: "Enter student University ID...",
            searchButton: "Search",
            clearSearch: "Clear",
            searchingRoster: "Searching...",
            checkIn: "Check In",
            searchMatchBadge: "Match",
            errSearchEmpty: "Please enter a University ID to search.",
            errUniversityIdNotFound: "University ID not found on event roster.",
            loadingRoster: "Loading attendee roster...",
            noAttendees: "No matching attendees.",
            noMatchingAttendees: "No matching attendees.",
            noAttendanceRecords: "No attendance records available for this event.",
            colName: "Full Name",
            colUniversityId: "University ID",
            colStatus: "Booking Status",
            colCheckInTime: "Check-in Time",
            colAttendanceStatus: "Attendance Status",
            colAction: "Check-in Action",
            markPresent: "Mark Present",
            markingPresent: "Checking in...",
            alreadyCheckedIn: "Already Checked In",
            nameUnavailable: "Name unavailable.",
            statusConfirmed: "Confirmed",
            statusWaitlisted: "Waitlisted",
            statusPresent: "Present",
            statusAbsent: "Absent",
            statusNotRecorded: "—",
            statusInvalid: "Invalid Status",
            unavailableAction: "Unavailable",
            viewQueuePosition: "Queue Position",
            queuePositionSummary: "Queue Position #{pos} of {total}",
            bookedAtLabel: "Booked",
            showingCountAll: "Total attendees: {count}",
            showingCountConfirmed: "Confirmed attendees: {count}",
            showingCountWaitlisted: "Waitlisted attendees: {count}",
            errNotAssigned: "You are not assigned to staff this event.",
            errAlreadyCheckedIn: "Attendee has already been checked in.",
            errWaitlisted: "Cannot check in: attendee status is Waitlisted.",
            errInvalidBooking: "Invalid booking reference.",
            errInvalidEvent: "Invalid event selected.",
            unableToConnect: "Unable to connect to Supabase.",
            checkInSuccess: "Attendee marked as Present.",
            edit: "Edit",
            save: "Save",
            saving: "Saving...",
            cancel: "Cancel",
            updateSuccess: "Attendance updated successfully.",
            updateFailed: "Updating attendance failed"
        },
        ar: {
            organizer: "منظم",
            backToDashboard: "العودة إلى لوحة تحكم المنظم ←",
            rosterEyebrow: "قائمة تسجيل الحضور",
            rosterHeading: "قائمة حضور الفعالية",
            rosterSubtitle: "ابحث عن المسجلين وقم بتسجيل حضورهم عند البوابة.",
            historyEyebrow: "سجل حضور الفعالية",
            historyHeading: "سجل الحضور",
            historySubtitle: "مراجعة نشاط الحضور المسجل وأوقات الدخول لهذه الفعالية السابقة.",
            statCheckedIn: "الحاضرون المسجلون (العدد الفعلي)",
            statConfirmedTotal: "الحجوزات المؤكدة",
            statWaitlistedTotal: "قائمة الانتظار",
            filterAll: "الكل",
            filterConfirmed: "مؤكد",
            filterWaitlisted: "قائمة الانتظار",
            searchPlaceholder: "البحث بالاسم أو الرقم الجامعي...",
            searchUniversityIdPlaceholder: "أدخل الرقم الجامعي للطالب...",
            searchButton: "بحث",
            clearSearch: "مسح",
            searchingRoster: "جارٍ البحث...",
            checkIn: "تسجيل الحضور",
            searchMatchBadge: "مطابق",
            errSearchEmpty: "يرجى إدخال الرقم الجامعي للبحث.",
            errUniversityIdNotFound: "الرقم الجامعي غير موجود في قائمة الفعالية.",
            loadingRoster: "جارٍ تحميل قائمة الحضور...",
            noAttendees: "No matching attendees.",
            noMatchingAttendees: "No matching attendees.",
            noAttendanceRecords: "No attendance records available for this event.",
            colName: "الاسم الكامل",
            colUniversityId: "الرقم الجامعي",
            colStatus: "حالة الحجز",
            colCheckInTime: "وقت تسجيل الحضور",
            colAttendanceStatus: "حالة الحضور",
            colAction: "تسجيل الحضور",
            markPresent: "تسجيل الحضور",
            markingPresent: "جارٍ التسجيل...",
            alreadyCheckedIn: "تم تسجيل الحضور",
            nameUnavailable: "Name unavailable.",
            statusConfirmed: "مؤكد",
            statusWaitlisted: "قائمة الانتظار",
            statusPresent: "حاضر",
            statusAbsent: "غائب",
            statusNotRecorded: "—",
            statusInvalid: "حالة غير صالحة",
            unavailableAction: "غير متاح",
            viewQueuePosition: "ترتيب الانتظار",
            queuePositionSummary: "الترتيب #{pos} من {total} في قائمة الانتظار",
            bookedAtLabel: "تاريخ الحجز",
            showingCountAll: "إجمالي المسجلين: {count}",
            showingCountConfirmed: "الحجوزات المؤكدة: {count}",
            showingCountWaitlisted: "قائمة الانتظار: {count}",
            errNotAssigned: "You are not assigned to staff this event.",
            errAlreadyCheckedIn: "Attendee has already been checked in.",
            errWaitlisted: "Cannot check in: attendee status is Waitlisted.",
            errInvalidBooking: "Invalid booking reference.",
            errInvalidEvent: "Invalid event selected.",
            unableToConnect: "تعذر الاتصال بقاعدة البيانات.",
            checkInSuccess: "تم تسجيل حضور المشارك بنجاح.",
            edit: "تعديل",
            save: "حفظ",
            saving: "جارٍ الحفظ...",
            cancel: "إلغاء",
            updateSuccess: "تم تحديث سجل الحضور بنجاح.",
            updateFailed: "فشل تحديث سجل الحضور."
        }
    };

    function getLanguage() {
        return document.documentElement.lang === "ar" ? "ar" : "en";
    }

    function t(key) {
        const lang = getLanguage();
        return translations[lang]?.[key] || translations.en[key] || key;
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, ch => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[ch]);
    }

    function getClient() {
        if (client) return client;
        if (window.aukDb) {
            client = window.aukDb;
            return client;
        }
        if (window.supabase && typeof window.supabase.createClient === "function") {
            client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
            window.aukDb = client;
            return client;
        }
        return null;
    }

    function setAccessMessage(text, type) {
        const el = $("access-message");
        if (!el) return;
        el.textContent = text || "";
        el.className = `form-message ${type || ""}`.trim();
    }

    function setFeedback(text, type) {
        const el = $("checkin-feedback");
        if (!el) return;
        if (!text) {
            el.textContent = "";
            el.className = "form-message";
            el.hidden = true;
            return;
        }
        el.textContent = text;
        el.className = `form-message ${type || ""}`.trim();
        el.hidden = false;
    }

    function setSearchFeedback(keyOrText, type) {
        const el = $("roster-search-feedback");
        if (!el) return;
        if (!keyOrText) {
            el.textContent = "";
            el.className = "form-message roster-search-feedback";
            delete el.dataset.i18nKey;
            el.hidden = true;
            return;
        }
        el.dataset.i18nKey = keyOrText;
        el.textContent = t(keyOrText);
        el.className = `form-message roster-search-feedback ${type || ""}`.trim();
        el.hidden = false;
    }

    function showToast(text, type) {
        const toast = $("toast");
        if (!toast) return;
        toast.textContent = text;
        toast.className = `toast ${type ? `toast-${type}` : ""}`.trim();
        toast.hidden = false;
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.hidden = true;
        }, 3500);
    }

    function isPastEvent(event) {
        if (!event || !event.event_date) return false;
        const endStr = String(event.end_time || "23:59:59").slice(0, 8);
        const eventEnd = new Date(`${event.event_date}T${endStr}`);
        if (Number.isNaN(eventEnd.getTime())) return false;
        return eventEnd < new Date();
    }

    function formatCheckInTime(timestamp) {
        if (!timestamp) return "—";
        const date = new Date(timestamp);
        if (Number.isNaN(date.getTime())) return "—";
        const locale = getLanguage() === "ar" ? "ar-KW" : undefined;
        return date.toLocaleString(locale, {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function toDatetimeLocalValue(timestamp) {
        if (!timestamp) return "";
        const date = new Date(timestamp);
        if (Number.isNaN(date.getTime())) return "";
        const pad = n => String(n).padStart(2, "0");
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    }

    function normalizeBookingStatus(status) {
        const normalized = String(status || "").trim().toLowerCase();
        if (normalized === "confirmed") return "confirmed";
        if (normalized === "waitlisted") return "waitlisted";
        return "invalid";
    }

    function updateTurnoutStats() {
        const checkedInCount = rosterRecords.filter(
            r => r.attendanceLog && r.attendanceLog.attendance_status === "Present"
        ).length;
        const confirmedCount = rosterRecords.filter(
            r => normalizeBookingStatus(r.status) === "confirmed"
        ).length;
        const waitlistedCount = rosterRecords.filter(
            r => normalizeBookingStatus(r.status) === "waitlisted"
        ).length;

        if ($("stat-checked-in")) $("stat-checked-in").textContent = String(checkedInCount);
        if ($("stat-confirmed-total")) $("stat-confirmed-total").textContent = String(confirmedCount);
        if ($("stat-waitlisted-total")) $("stat-waitlisted-total").textContent = String(waitlistedCount);

        if ($("filter-count-all")) $("filter-count-all").textContent = String(rosterRecords.length);
        if ($("filter-count-confirmed")) $("filter-count-confirmed").textContent = String(confirmedCount);
        if ($("filter-count-waitlisted")) $("filter-count-waitlisted").textContent = String(waitlistedCount);

        document.querySelectorAll(".filter-tab[data-status-filter]").forEach(tab => {
            const isSelected = tab.dataset.statusFilter === activeFilter;
            tab.classList.toggle("active", isSelected);
            tab.setAttribute("aria-selected", isSelected ? "true" : "false");
        });

        const summaryEl = $("filter-count-summary");
        if (summaryEl) {
            const count = activeFilter === "confirmed"
                ? confirmedCount
                : (activeFilter === "waitlisted" ? waitlistedCount : rosterRecords.length);
            const templateKey = activeFilter === "confirmed"
                ? "showingCountConfirmed"
                : (activeFilter === "waitlisted" ? "showingCountWaitlisted" : "showingCountAll");
            summaryEl.textContent = t(templateKey).replace("{count}", String(count));
        }
    }

    function renderWaitlistPositionPanel() {
        const panel = $("waitlist-position-panel");
        if (!panel) return;

        if (!selectedWaitlistBookingId) {
            panel.hidden = true;
            return;
        }

        const record = rosterRecords.find(
            r => Number(r.booking_id) === Number(selectedWaitlistBookingId) &&
                normalizeBookingStatus(r.status) === "waitlisted"
        );
        if (!record) {
            selectedWaitlistBookingId = null;
            panel.hidden = true;
            return;
        }

        const totalWaitlisted = rosterRecords.filter(
            r => normalizeBookingStatus(r.status) === "waitlisted"
        ).length;

        const badgeEl = $("waitlist-position-badge");
        const titleEl = $("waitlist-position-title");
        const metaEl = $("waitlist-position-meta");

        if (badgeEl) badgeEl.textContent = `#${record.waitlistPosition}`;
        if (titleEl) {
            const posText = t("queuePositionSummary")
                .replace("{pos}", String(record.waitlistPosition))
                .replace("{total}", String(totalWaitlisted));
            titleEl.textContent = `${record.displayName} — ${posText}`;
        }
        if (metaEl) {
            const bookedText = record.bookingDate
                ? `${t("bookedAtLabel")}: ${new Date(record.bookingDate).toLocaleString()}`
                : "";
            metaEl.textContent = [record.universityId || "—", bookedText].filter(Boolean).join(" · ");
        }

        panel.hidden = false;
    }

    function renderRoster() {
        updateTurnoutStats();

        const container = $("roster-container");
        if (!container) return;

        if (isPastEventMode) {
            const hasAnyLogs = rosterRecords.some(r => Boolean(r.attendanceLog));
            if (!hasAnyLogs) {
                if ($("waitlist-position-panel")) $("waitlist-position-panel").hidden = true;
                container.innerHTML = `<div class="empty-state">${escapeHTML(t("noAttendanceRecords"))}</div>`;
                return;
            }
        }

        const filteredRecords = rosterRecords.filter(record => {
            const norm = normalizeBookingStatus(record.status);
            if (activeFilter === "confirmed") return norm === "confirmed";
            if (activeFilter === "waitlisted") return norm === "waitlisted";
            return true;
        });

        // Pin matching searched attendee row to the top of the roster
        if (highlightedBookingId !== null) {
            const matchIdx = filteredRecords.findIndex(
                r => Number(r.booking_id) === Number(highlightedBookingId)
            );
            if (matchIdx > 0) {
                const [matched] = filteredRecords.splice(matchIdx, 1);
                filteredRecords.unshift(matched);
            }
        }

        renderWaitlistPositionPanel();

        if (!filteredRecords.length) {
            container.innerHTML = `<div class="empty-state">${escapeHTML(t("noMatchingAttendees"))}</div>`;
            return;
        }

        const rowsHTML = filteredRecords.map(record => {
            const normStatus = normalizeBookingStatus(record.status);
            const isConfirmed = normStatus === "confirmed";
            const isWaitlisted = normStatus === "waitlisted";
            const isInvalid = normStatus === "invalid";
            const hasLog = Boolean(record.attendanceLog);
            const isHighlighted = highlightedBookingId !== null &&
                Number(record.booking_id) === Number(highlightedBookingId);

            const statusLabel = isWaitlisted
                ? t("statusWaitlisted")
                : (isConfirmed
                    ? t("statusConfirmed")
                    : (record.status ? String(record.status) : t("statusInvalid")));
            const statusClass = isWaitlisted
                ? "status-waitlisted"
                : (isConfirmed ? "status-confirmed" : "status-invalid");

            const isSelectedWaitlist = isWaitlisted &&
                Number(selectedWaitlistBookingId) === Number(record.booking_id);
            const rowClasses = [
                isWaitlisted ? "roster-row-waitlisted" : "",
                isSelectedWaitlist ? "roster-row-selected" : "",
                isHighlighted ? "roster-row-highlighted" : ""
            ].filter(Boolean).join(" ");
            const matchBadgeHTML = isHighlighted
                ? `<span class="search-match-pill">${escapeHTML(t("searchMatchBadge"))}</span>`
                : "";

            if (isPastEventMode) {
                const rawCheckInTime = record.attendanceLog?.check_in_time;
                const checkInDisplay = formatCheckInTime(rawCheckInTime);
                const hasCheckInTime = Boolean(rawCheckInTime && checkInDisplay !== "—");
                const attBadgeHTML = hasCheckInTime
                    ? `<span class="booking-status-badge status-confirmed">${escapeHTML(t("statusPresent"))}</span>`
                    : `<span class="booking-status-badge status-invalid">${escapeHTML(t("statusAbsent"))}</span>`;
                const isEditing = isConfirmed && Number(editingBookingId) === Number(record.booking_id);
                const checkInCellHTML = isEditing
                    ? `
                        <div class="checkin-edit-wrap">
                            <input type="datetime-local" class="checkin-edit-input"
                                id="edit-checkin-input-${escapeHTML(record.booking_id)}"
                                value="${escapeHTML(toDatetimeLocalValue(rawCheckInTime))}"
                                aria-label="${escapeHTML(t("colCheckInTime"))}">
                            <button type="button" class="btn-save-checkin"
                                id="save-checkin-${escapeHTML(record.booking_id)}"
                                data-booking-id="${escapeHTML(record.booking_id)}">
                                ${escapeHTML(t("save"))}
                            </button>
                            <button type="button" class="btn-cancel-checkin"
                                id="cancel-checkin-${escapeHTML(record.booking_id)}"
                                data-booking-id="${escapeHTML(record.booking_id)}">
                                ${escapeHTML(t("cancel"))}
                            </button>
                        </div>
                    `
                    : `
                        <div class="checkin-time-cell">
                            <span class="attendee-uid">${escapeHTML(checkInDisplay)}</span>
                            ${isConfirmed ? `
                                <button type="button" class="btn-edit-checkin"
                                    id="edit-checkin-${escapeHTML(record.booking_id)}"
                                    data-booking-id="${escapeHTML(record.booking_id)}">
                                    ${escapeHTML(t("edit"))}
                                </button>
                            ` : ""}
                        </div>
                    `;

                return `
                    <tr class="${rowClasses}"
                        data-booking-id="${escapeHTML(record.booking_id)}"
                        data-status="${escapeHTML(normStatus)}">
                        <td data-label="${escapeHTML(t("colName"))}">
                            <span class="attendee-name ${record.isNameMissing ? "name-missing" : ""}">
                                ${escapeHTML(record.displayName)}
                            </span>
                            ${matchBadgeHTML}
                        </td>
                        <td data-label="${escapeHTML(t("colUniversityId"))}">
                            <span class="attendee-uid">${escapeHTML(record.universityId || "—")}</span>
                        </td>
                        <td data-label="${escapeHTML(t("colStatus"))}">
                            <span class="booking-status-badge ${statusClass}">
                                ${escapeHTML(statusLabel)}
                            </span>
                        </td>
                        <td data-label="${escapeHTML(t("colCheckInTime"))}">
                            ${checkInCellHTML}
                        </td>
                        <td data-label="${escapeHTML(t("colAttendanceStatus"))}">
                            ${attBadgeHTML}
                        </td>
                    </tr>
                `;
            }

            let actionHTML = "";
            if (hasLog && isConfirmed) {
                actionHTML = `
                    <button type="button" class="checked-in-badge" disabled aria-disabled="true"
                        data-booking-id="${escapeHTML(record.booking_id)}">
                        ✓ ${escapeHTML(t("alreadyCheckedIn"))}
                    </button>
                `;
            } else if (isWaitlisted) {
                actionHTML = `
                    <div class="waitlisted-action-wrap">
                        <button type="button" class="btn-waitlisted-disabled" disabled aria-disabled="true"
                            title="${escapeHTML(t("errWaitlisted"))}">
                            ${escapeHTML(t("markPresent"))}
                        </button>
                        <button type="button" class="btn-select-waitlist"
                            data-booking-id="${escapeHTML(record.booking_id)}">
                            ${escapeHTML(t("viewQueuePosition"))}
                        </button>
                    </div>
                `;
            } else if (isInvalid) {
                actionHTML = `
                    <button type="button" class="btn-waitlisted-disabled" disabled aria-disabled="true">
                        ${escapeHTML(t("unavailableAction"))}
                    </button>
                `;
            } else {
                const actionLabel = isHighlighted ? t("checkIn") : t("markPresent");
                const actionClass = isHighlighted ? "btn-mark-present btn-checkin-highlighted" : "btn-mark-present";
                actionHTML = `
                    <button type="button" class="${actionClass}"
                        id="mark-present-${escapeHTML(record.booking_id)}"
                        data-booking-id="${escapeHTML(record.booking_id)}">
                        ${escapeHTML(actionLabel)}
                    </button>
                `;
            }

            return `
                <tr class="${rowClasses}"
                    data-booking-id="${escapeHTML(record.booking_id)}"
                    data-status="${escapeHTML(normStatus)}"
                    ${isHighlighted ? 'data-highlighted="true"' : ""}
                    ${isWaitlisted ? `tabindex="0" aria-selected="${isSelectedWaitlist ? "true" : "false"}"` : ""}>
                    <td data-label="${escapeHTML(t("colName"))}">
                        <span class="attendee-name ${record.isNameMissing ? "name-missing" : ""}">
                            ${escapeHTML(record.displayName)}
                        </span>
                        ${matchBadgeHTML}
                    </td>
                    <td data-label="${escapeHTML(t("colUniversityId"))}">
                        <span class="attendee-uid">${escapeHTML(record.universityId || "—")}</span>
                    </td>
                    <td data-label="${escapeHTML(t("colStatus"))}">
                        <span class="booking-status-badge ${statusClass}">
                            ${escapeHTML(statusLabel)}
                        </span>
                    </td>
                    <td data-label="${escapeHTML(t("colAction"))}">
                        ${actionHTML}
                    </td>
                </tr>
            `;
        }).join("");

        const headersHTML = isPastEventMode
            ? `
                <tr>
                    <th>${escapeHTML(t("colName"))}</th>
                    <th>${escapeHTML(t("colUniversityId"))}</th>
                    <th>${escapeHTML(t("colStatus"))}</th>
                    <th>${escapeHTML(t("colCheckInTime"))}</th>
                    <th>${escapeHTML(t("colAttendanceStatus"))}</th>
                </tr>
            `
            : `
                <tr>
                    <th>${escapeHTML(t("colName"))}</th>
                    <th>${escapeHTML(t("colUniversityId"))}</th>
                    <th>${escapeHTML(t("colStatus"))}</th>
                    <th>${escapeHTML(t("colAction"))}</th>
                </tr>
            `;

        container.innerHTML = `
            <div class="roster-table-wrap">
                <table class="roster-table">
                    <thead>
                        ${headersHTML}
                    </thead>
                    <tbody>
                        ${rowsHTML}
                    </tbody>
                </table>
            </div>
        `;
    }

    async function handleMarkPresent(bookingId) {
        setFeedback("", "");

        // AC 5: Validate booking_id
        if (bookingId === undefined || bookingId === null || String(bookingId).trim() === "") {
            setFeedback(t("errInvalidBooking"), "error");
            showToast(t("errInvalidBooking"), "error");
            return;
        }
        const parsedBookingId = Number(bookingId);
        if (Number.isNaN(parsedBookingId) || !Number.isInteger(parsedBookingId) || parsedBookingId <= 0) {
            setFeedback(t("errInvalidBooking"), "error");
            showToast(t("errInvalidBooking"), "error");
            return;
        }

        const record = rosterRecords.find(r => Number(r.booking_id) === parsedBookingId);
        if (!record) {
            setFeedback(t("errInvalidBooking"), "error");
            showToast(t("errInvalidBooking"), "error");
            return;
        }

        // Prevent checking in Waitlisted or invalid-status attendees
        const normStatus = normalizeBookingStatus(record.status);
        if (normStatus === "waitlisted") {
            setFeedback(t("errWaitlisted"), "error");
            showToast(t("errWaitlisted"), "error");
            return;
        }
        if (normStatus !== "confirmed") {
            setFeedback(t("errInvalidBooking"), "error");
            showToast(t("errInvalidBooking"), "error");
            return;
        }

        // AC 3: Prevent duplicate check-in
        if (record.attendanceLog) {
            setFeedback(t("errAlreadyCheckedIn"), "error");
            showToast(t("errAlreadyCheckedIn"), "error");
            return;
        }

        const btn = $(`mark-present-${parsedBookingId}`);
        if (btn) {
            btn.disabled = true;
            btn.textContent = t("markingPresent");
        }

        try {
            // AC 7: Verify public.is_assigned_organizer() before check-in
            const { data: isAssigned, error: rpcErr } = await client.rpc("is_assigned_organizer", {
                p_event_id: currentEventId
            });
            if (rpcErr || isAssigned !== true) {
                setFeedback(t("errNotAssigned"), "error");
                showToast(t("errNotAssigned"), "error");
                if (btn) {
                    btn.disabled = false;
                    btn.textContent = t("markPresent");
                }
                return;
            }

            // AC 2: Insert attendance_logs record
            const { data, error } = await client
                .from("attendance_logs")
                .insert([
                    {
                        booking_id: parsedBookingId,
                        organizer_id: currentUser.id,
                        attendance_status: "Present",
                        check_in_time: new Date().toISOString()
                    }
                ])
                .select("log_id, booking_id, organizer_id, attendance_status, check_in_time")
                .single();

            if (error) throw error;

            record.attendanceLog = data;
            setFeedback(t("checkInSuccess"), "success");
            showToast(t("checkInSuccess"), "success");
            renderRoster();
        } catch (err) {
            console.error("Check-in error:", err);
            const code = err?.code;
            const msg = String(err?.message || "");

            if (code === "23505" || msg.toLowerCase().includes("duplicate") || msg.toLowerCase().includes("unique")) {
                // Already checked in in DB — sync state
                const { data: existingLog } = await client
                    .from("attendance_logs")
                    .select("log_id, booking_id, organizer_id, attendance_status, check_in_time")
                    .eq("booking_id", parsedBookingId)
                    .maybeSingle();
                if (existingLog) record.attendanceLog = existingLog;
                setFeedback(t("errAlreadyCheckedIn"), "error");
                showToast(t("errAlreadyCheckedIn"), "error");
                renderRoster();
                return;
            }

            if (msg.includes("confirmed bookings")) {
                setFeedback(t("errWaitlisted"), "error");
                showToast(t("errWaitlisted"), "error");
            } else if (msg.includes("Booking does not exist")) {
                setFeedback(t("errInvalidBooking"), "error");
                showToast(t("errInvalidBooking"), "error");
            } else if (code === "42501" || msg.includes("not assigned")) {
                setFeedback(t("errNotAssigned"), "error");
                showToast(t("errNotAssigned"), "error");
            } else {
                setFeedback(msg || t("unableToConnect"), "error");
                showToast(msg || t("unableToConnect"), "error");
            }

            if (btn) {
                btn.disabled = false;
                btn.textContent = t("markPresent");
            }
        }
    }

    async function loadRoster() {
        const container = $("roster-container");
        if (container) {
            container.innerHTML = `<div class="empty-state">${escapeHTML(t("loadingRoster"))}</div>`;
        }

        try {
            // Load event info, event bookings + attendance_logs, and user profiles in parallel
            const [eventRes, bookingsRes, usersRes] = await Promise.all([
                client
                    .from("events")
                    .select("event_id, title, event_date, start_time, end_time, venues(venue_name, location)")
                    .eq("event_id", currentEventId)
                    .maybeSingle(),
                client
                    .from("bookings")
                    .select(`
                        booking_id,
                        user_id,
                        event_id,
                        booking_date,
                        status,
                        attendance_logs (
                            log_id,
                            booking_id,
                            organizer_id,
                            attendance_status,
                            check_in_time
                        )
                    `)
                    .eq("event_id", currentEventId)
                    .neq("status", "Cancelled")
                    .order("booking_date", { ascending: true }),
                client
                    .from("users")
                    .select("user_id, name, university_id")
            ]);

            if (eventRes.error || !eventRes.data) {
                setAccessMessage(t("errInvalidEvent"), "error");
                return;
            }

            currentEvent = eventRes.data;
            isPastEventMode = isPastEvent(currentEvent);

            const headingKey = isPastEventMode ? "historyHeading" : "rosterHeading";
            const eyebrowKey = isPastEventMode ? "historyEyebrow" : "rosterEyebrow";
            document.title = `${t(headingKey)} | AUK Events`;

            const eyebrowEl = document.querySelector('[data-i18n="rosterEyebrow"]');
            if (eyebrowEl) eyebrowEl.textContent = t(eyebrowKey);

            const titleEl = $("page-title");
            if (titleEl && currentEvent.title) {
                titleEl.textContent = `${currentEvent.title} — ${t(headingKey)}`;
            }

            const subtitleEl = $("event-meta-subtitle");
            if (subtitleEl) {
                const venueName = currentEvent.venues?.venue_name || "";
                const timeRange = [
                    String(currentEvent.start_time || "").slice(0, 5),
                    String(currentEvent.end_time || "").slice(0, 5)
                ].filter(Boolean).join(" – ");
                const parts = [currentEvent.event_date, timeRange, venueName].filter(Boolean);
                if (parts.length) subtitleEl.textContent = parts.join(" · ");
            }

            if (bookingsRes.error) throw bookingsRes.error;

            const usersMap = new Map();
            (usersRes.data || []).forEach(u => {
                usersMap.set(u.user_id, u);
            });

            rosterRecords = (bookingsRes.data || []).map(b => {
                const user = usersMap.get(b.user_id) || {};
                const rawName = user.name;
                const isNameMissing = rawName === null || rawName === undefined || String(rawName).trim() === "";
                const displayName = isNameMissing ? t("nameUnavailable") : String(rawName).trim();

                const rawLog = Array.isArray(b.attendance_logs)
                    ? b.attendance_logs[0] || null
                    : b.attendance_logs || null;

                return {
                    booking_id: b.booking_id,
                    user_id: b.user_id,
                    bookingDate: b.booking_date,
                    status: b.status,
                    displayName,
                    isNameMissing,
                    universityId: user.university_id || "",
                    attendanceLog: rawLog,
                    waitlistPosition: null
                };
            });

            // Assign exact chronological queue positions (1-based) to waitlisted bookings
            const waitlistedSorted = rosterRecords
                .filter(r => normalizeBookingStatus(r.status) === "waitlisted")
                .sort((a, b) => {
                    const timeA = a.bookingDate ? new Date(a.bookingDate).getTime() : 0;
                    const timeB = b.bookingDate ? new Date(b.bookingDate).getTime() : 0;
                    if (timeA !== timeB) return timeA - timeB;
                    return Number(a.booking_id) - Number(b.booking_id);
                });
            waitlistedSorted.forEach((rec, idx) => {
                rec.waitlistPosition = idx + 1;
            });

            if (isPastEventMode) {
                rosterRecords.sort((a, b) => {
                    const tA = a.attendanceLog?.check_in_time ? new Date(a.attendanceLog.check_in_time).getTime() : Infinity;
                    const tB = b.attendanceLog?.check_in_time ? new Date(b.attendanceLog.check_in_time).getTime() : Infinity;
                    if (tA !== tB) return tA - tB;
                    const bA = a.bookingDate ? new Date(a.bookingDate).getTime() : 0;
                    const bB = b.bookingDate ? new Date(b.bookingDate).getTime() : 0;
                    if (bA !== bB) return bA - bB;
                    return Number(a.booking_id) - Number(b.booking_id);
                });
            }

            renderRoster();
        } catch (err) {
            console.error("Failed to load attendee roster:", err);
            if (container) {
                container.innerHTML = `<div class="empty-state">${escapeHTML(t("unableToConnect"))}</div>`;
            }
        }
    }

    function handleStartEdit(bookingId) {
        setFeedback("", "");
        editingBookingId = Number(bookingId);
        renderRoster();
        const input = $(`edit-checkin-input-${editingBookingId}`);
        if (input) input.focus();
    }

    function handleCancelEdit() {
        editingBookingId = null;
        setFeedback("", "");
        renderRoster();
    }

    async function handleSaveCheckInTime(bookingId) {
        setFeedback("", "");

        const parsedBookingId = Number(bookingId);
        const record = rosterRecords.find(r => Number(r.booking_id) === parsedBookingId);
        if (!record) {
            setFeedback(t("updateFailed"), "error");
            showToast(t("updateFailed"), "error");
            return;
        }

        const input = $(`edit-checkin-input-${parsedBookingId}`);
        const rawValue = input ? String(input.value || "").trim() : "";
        if (!rawValue) {
            setFeedback(t("updateFailed"), "error");
            showToast(t("updateFailed"), "error");
            return;
        }

        const parsedDate = new Date(rawValue);
        if (Number.isNaN(parsedDate.getTime())) {
            setFeedback(t("updateFailed"), "error");
            showToast(t("updateFailed"), "error");
            return;
        }

        const isoCheckInTime = parsedDate.toISOString();
        const saveBtn = $(`save-checkin-${parsedBookingId}`);
        const cancelBtn = $(`cancel-checkin-${parsedBookingId}`);
        if (saveBtn) {
            saveBtn.disabled = true;
            saveBtn.textContent = t("saving");
        }
        if (cancelBtn) cancelBtn.disabled = true;

        const previousLog = record.attendanceLog ? { ...record.attendanceLog } : null;

        try {
            let data = null;
            let error = null;

            if (record.attendanceLog && record.attendanceLog.log_id) {
                const res = await client
                    .from("attendance_logs")
                    .update({
                        check_in_time: isoCheckInTime,
                        attendance_status: "Present"
                    })
                    .eq("log_id", record.attendanceLog.log_id)
                    .select("log_id, booking_id, organizer_id, attendance_status, check_in_time")
                    .single();
                data = res.data;
                error = res.error;
            } else {
                const res = await client
                    .from("attendance_logs")
                    .insert([
                        {
                            booking_id: parsedBookingId,
                            organizer_id: currentUser.id,
                            attendance_status: "Present",
                            check_in_time: isoCheckInTime
                        }
                    ])
                    .select("log_id, booking_id, organizer_id, attendance_status, check_in_time")
                    .single();
                data = res.data;
                error = res.error;
            }

            if (error || !data) {
                throw error || new Error("Update returned no data");
            }

            record.attendanceLog = data;
            editingBookingId = null;
            setFeedback(t("updateSuccess"), "success");
            showToast(t("updateSuccess"), "success");
            renderRoster();
        } catch (err) {
            console.error("Attendance update error:", err);
            record.attendanceLog = previousLog;
            setFeedback(t("updateFailed"), "error");
            showToast(t("updateFailed"), "error");
            if (saveBtn) {
                saveBtn.disabled = false;
                saveBtn.textContent = t("save");
            }
            if (cancelBtn) cancelBtn.disabled = false;
        }
    }

    function selectWaitlistedAttendee(bookingId) {
        selectedWaitlistBookingId = Number(bookingId);
        renderRoster();
    }

    function escapeLikePattern(value) {
        return String(value).replace(/[\\%_]/g, ch => `\\${ch}`);
    }

    function updateSearchClearButtons(hasInput) {
        const clearBtn = $("roster-search-clear");
        const resetBtn = $("roster-search-reset");
        if (clearBtn) clearBtn.hidden = !hasInput;
        if (resetBtn) resetBtn.hidden = !hasInput && highlightedBookingId === null;
    }

    function clearRosterSearch(shouldFocus = true) {
        const input = $("roster-search-input");
        if (input) input.value = "";
        highlightedBookingId = null;
        setSearchFeedback("", "");
        updateSearchClearButtons(false);
        renderRoster();
        if (shouldFocus && input) input.focus();
    }

    async function handleSearchByUniversityId(event) {
        if (event) event.preventDefault();

        const input = $("roster-search-input");
        const submitBtn = $("roster-search-submit");
        const rawQuery = input ? String(input.value || "").trim() : "";

        // AC 4: Reject empty or blank University ID search
        if (!rawQuery) {
            highlightedBookingId = null;
            setSearchFeedback("errSearchEmpty", "error");
            updateSearchClearButtons(Boolean(input && input.value));
            renderRoster();
            if (input) input.focus();
            return;
        }

        setSearchFeedback("", "");
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = t("searchingRoster");
        }

        try {
            // AC 2: Query public.users.university_id matching confirmed bookings for current events.event_id
            const escapedQuery = escapeLikePattern(rawQuery);
            const { data: matchedUsers, error: usersErr } = await client
                .from("users")
                .select("user_id, name, university_id")
                .ilike("university_id", escapedQuery);

            if (usersErr) throw usersErr;

            const exactUsers = (matchedUsers || []).filter(
                u => String(u.university_id || "").trim().toLowerCase() === rawQuery.toLowerCase()
            );

            if (exactUsers.length === 0) {
                highlightedBookingId = null;
                setSearchFeedback("errUniversityIdNotFound", "error");
                updateSearchClearButtons(true);
                renderRoster();
                return;
            }

            const matchedUserIds = exactUsers.map(u => u.user_id);
            const { data: matchedBookings, error: bookingsErr } = await client
                .from("bookings")
                .select(`
                    booking_id,
                    user_id,
                    event_id,
                    booking_date,
                    status,
                    attendance_logs (
                        log_id,
                        booking_id,
                        organizer_id,
                        attendance_status,
                        check_in_time
                    )
                `)
                .eq("event_id", currentEventId)
                .in("user_id", matchedUserIds)
                .neq("status", "Cancelled");

            if (bookingsErr) throw bookingsErr;

            const confirmedBooking = (matchedBookings || []).find(
                b => normalizeBookingStatus(b.status) === "confirmed"
            );

            if (!confirmedBooking) {
                highlightedBookingId = null;
                setSearchFeedback("errUniversityIdNotFound", "error");
                updateSearchClearButtons(true);
                renderRoster();
                return;
            }

            // Sync or add matched confirmed booking into rosterRecords so UI always has fresh state
            const matchedUser = exactUsers.find(u => u.user_id === confirmedBooking.user_id) || exactUsers[0];
            const rawName = matchedUser?.name;
            const isNameMissing = rawName === null || rawName === undefined || String(rawName).trim() === "";
            const displayName = isNameMissing ? t("nameUnavailable") : String(rawName).trim();
            const rawLog = Array.isArray(confirmedBooking.attendance_logs)
                ? confirmedBooking.attendance_logs[0] || null
                : confirmedBooking.attendance_logs || null;

            const existingIdx = rosterRecords.findIndex(
                r => Number(r.booking_id) === Number(confirmedBooking.booking_id)
            );
            const updatedRecord = {
                booking_id: confirmedBooking.booking_id,
                user_id: confirmedBooking.user_id,
                bookingDate: confirmedBooking.booking_date,
                status: confirmedBooking.status,
                displayName,
                isNameMissing,
                universityId: matchedUser?.university_id || rawQuery,
                attendanceLog: rawLog,
                waitlistPosition: null
            };
            if (existingIdx >= 0) {
                rosterRecords[existingIdx] = updatedRecord;
            } else {
                rosterRecords.unshift(updatedRecord);
            }

            // Ensure confirmed row is visible even if Waitlisted tab was active
            if (activeFilter === "waitlisted") {
                activeFilter = "all";
            }

            highlightedBookingId = Number(confirmedBooking.booking_id);
            updateSearchClearButtons(true);
            renderRoster();

            const highlightedRow = document.querySelector("tr.roster-row-highlighted");
            if (highlightedRow && typeof highlightedRow.scrollIntoView === "function") {
                highlightedRow.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
        } catch (err) {
            console.error("University ID search error:", err);
            highlightedBookingId = null;
            setSearchFeedback(err?.message || "unableToConnect", "error");
            updateSearchClearButtons(true);
            renderRoster();
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = t("searchButton");
            }
        }
    }

    function initControls() {
        const searchForm = $("roster-search-form");
        const searchInput = $("roster-search-input");
        const clearBtn = $("roster-search-clear");
        const resetBtn = $("roster-search-reset");

        if (searchForm) {
            searchForm.addEventListener("submit", handleSearchByUniversityId);
        }

        if (searchInput) {
            searchInput.addEventListener("input", () => {
                const hasVal = searchInput.value.length > 0;
                if (!hasVal) {
                    highlightedBookingId = null;
                    setSearchFeedback("", "");
                    renderRoster();
                }
                updateSearchClearButtons(hasVal);
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener("click", () => clearRosterSearch(true));
        }

        if (resetBtn) {
            resetBtn.addEventListener("click", () => clearRosterSearch(true));
        }
        document.querySelectorAll(".filter-tab[data-status-filter]").forEach(tab => {
            tab.addEventListener("click", () => {
                activeFilter = tab.dataset.statusFilter || "all";
                if (activeFilter === "confirmed") {
                    selectedWaitlistBookingId = null;
                }
                renderRoster();
            });
        });

        const closeBtn = $("waitlist-position-close");
        if (closeBtn) {
            closeBtn.addEventListener("click", () => {
                selectedWaitlistBookingId = null;
                renderRoster();
            });
        }

        const container = $("roster-container");
        if (container) {
            container.addEventListener("click", e => {
                const editBtn = e.target.closest(".btn-edit-checkin");
                if (editBtn) {
                    handleStartEdit(editBtn.dataset.bookingId);
                    return;
                }

                const saveBtn = e.target.closest(".btn-save-checkin");
                if (saveBtn) {
                    handleSaveCheckInTime(saveBtn.dataset.bookingId);
                    return;
                }

                const cancelBtn = e.target.closest(".btn-cancel-checkin");
                if (cancelBtn) {
                    handleCancelEdit();
                    return;
                }

                const markBtn = e.target.closest(".btn-mark-present");
                if (markBtn) {
                    handleMarkPresent(markBtn.dataset.bookingId);
                    return;
                }

                const waitlistBtn = e.target.closest(".btn-select-waitlist");
                if (waitlistBtn) {
                    selectWaitlistedAttendee(waitlistBtn.dataset.bookingId);
                    return;
                }

                const waitlistRow = e.target.closest("tr[data-status='waitlisted']");
                if (waitlistRow) {
                    selectWaitlistedAttendee(waitlistRow.dataset.bookingId);
                }
            });

            container.addEventListener("keydown", e => {
                if (e.key !== "Enter" && e.key !== " ") return;
                const waitlistRow = e.target.closest("tr[data-status='waitlisted']");
                if (!waitlistRow) return;
                e.preventDefault();
                selectWaitlistedAttendee(waitlistRow.dataset.bookingId);
            });
        }
    }

    function applyTranslations() {
        const lang = getLanguage();
        const dict = translations[lang] || translations.en;
        document.querySelectorAll("main [data-i18n]").forEach(el => {
            const key = el.dataset.i18n;
            if (dict[key]) el.textContent = dict[key];
        });
        document.querySelectorAll("main [data-i18n-placeholder]").forEach(el => {
            const key = el.dataset.i18nPlaceholder;
            if (dict[key]) el.placeholder = dict[key];
        });
        const searchFeedbackEl = $("roster-search-feedback");
        if (searchFeedbackEl && searchFeedbackEl.dataset.i18nKey) {
            searchFeedbackEl.textContent = t(searchFeedbackEl.dataset.i18nKey);
        }
        if (currentEvent) {
            const headingKey = isPastEventMode ? "historyHeading" : "rosterHeading";
            const eyebrowKey = isPastEventMode ? "historyEyebrow" : "rosterEyebrow";
            const eyebrowEl = document.querySelector('[data-i18n="rosterEyebrow"]');
            if (eyebrowEl) eyebrowEl.textContent = t(eyebrowKey);
            const titleEl = $("page-title");
            if (titleEl && currentEvent.title) {
                titleEl.textContent = `${currentEvent.title} — ${t(headingKey)}`;
            }
        }
        if (rosterRecords.length || currentEvent) {
            renderRoster();
        }
    }

    async function initialize() {
        const yearEl = $("current-year");
        if (yearEl) yearEl.textContent = String(new Date().getFullYear());

        initControls();
        applyTranslations();

        const observer = new MutationObserver(() => {
            applyTranslations();
        });
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["lang"]
        });

        const db = getClient();
        if (!db) {
            setAccessMessage(t("unableToConnect"), "error");
            return;
        }

        // Parse event_id from URL
        const params = new URLSearchParams(window.location.search);
        const rawEventId = params.get("event_id");
        const parsedEventId = Number(rawEventId);
        if (!rawEventId || Number.isNaN(parsedEventId) || !Number.isInteger(parsedEventId) || parsedEventId <= 0) {
            setAccessMessage(t("errInvalidEvent"), "error");
            return;
        }
        currentEventId = parsedEventId;

        const { data: sessionData, error: sessionError } = await db.auth.getSession();
        if (sessionError) {
            setAccessMessage(t("unableToConnect"), "error");
            return;
        }

        if (!sessionData?.session?.user) {
            setAccessMessage(t("errNotAssigned"), "error");
            return;
        }

        currentUser = sessionData.session.user;

        // AC 7: Verify public.is_assigned_organizer(p_event_id)
        const { data: isAssigned, error: rpcErr } = await db.rpc("is_assigned_organizer", {
            p_event_id: currentEventId
        });

        if (rpcErr || isAssigned !== true) {
            setAccessMessage(t("errNotAssigned"), "error");
            return;
        }

        setAccessMessage("");
        const badge = $("organizer-badge");
        if (badge) badge.hidden = false;

        const content = $("roster-content");
        if (content) content.hidden = false;

        await loadRoster();
    }

    initialize();
})();
