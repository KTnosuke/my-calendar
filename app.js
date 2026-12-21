// =================================
// My Schedule - メイン処理
// =================================

const STORAGE_KEY = "myScheduleEvents";

let events = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

let currentDate = new Date();
let selectedDate = formatDate(new Date());
let shiftDrafts = [];

// 日付を YYYY-MM-DD に変換
function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

// データ保存
function saveEvents() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

// 画面切り替え
function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(pageId).classList.add("active");

    document.querySelectorAll(".nav-button").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageId
        );
    });

    if (pageId === "shiftListPage") {
        renderShiftList();
    }
}

// カレンダー表示
function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    document.getElementById("monthTitle").textContent =
        `${year}年 ${month + 1}月`;

    const calendar = document.getElementById("calendar");
    calendar.innerHTML = "";

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "calendar-day empty";
        calendar.appendChild(empty);
    }

    for (let day = 1; day <= lastDate; day++) {
        const date = formatDate(new Date(year, month, day));

        const dayEvents = events.filter(e => e.date === date);

        const cell = document.createElement("div");
cell.className = "calendar-day";

const weekDay = new Date(year, month, day).getDay();

if (weekDay === 0) {
    cell.classList.add("sunday");
}

if (weekDay === 6) {
    cell.classList.add("saturday");
}

        if (date === formatDate(new Date())) {
            cell.classList.add("today");
        }

        if (date === selectedDate) {
            cell.classList.add("selected");
        }

        const number = document.createElement("span");
        number.className = "day-number";
        number.textContent = day;

        cell.appendChild(number);

        dayEvents.slice(0, 2).forEach(event => {
    const item = document.createElement("div");
    item.className = `calendar-event ${event.category}`;

    item.textContent = `${event.start || ""}－${event.end || ""}`;

    cell.appendChild(item);
});

if (dayEvents.length > 2) {
    const more = document.createElement("div");
    more.className = "calendar-more";
    more.textContent = `+${dayEvents.length - 2}`;

    cell.appendChild(more);
}

        cell.addEventListener("click", () => {
            selectedDate = date;
            renderCalendar();
            renderDailyPreview();
        });

        cell.addEventListener("dblclick", () => {
            showDayPage(date);
        });

        calendar.appendChild(cell);
    }
}

// 選択日の予定表示
function renderDailyPreview() {
    const title = document.getElementById("selectedDateTitle");
    const preview = document.getElementById("dailyPreview");

    title.textContent = selectedDate.replaceAll("-", "/");

    const dayEvents = events.filter(e => e.date === selectedDate);

    preview.innerHTML = "";

    if (dayEvents.length === 0) {
        preview.textContent = "予定はありません";
        return;
    }

    dayEvents.forEach(event => {
        const item = document.createElement("div");
        item.className = `event-item ${event.category}`;

        item.textContent =
    `${event.start || ""}－${event.end || ""}　${event.title}`;

        preview.appendChild(item);
    });
}

// 予定追加
function addEvent(date) {
    const title = prompt("予定の名前を入力してください");
    if (!title) return;

    const start = prompt("開始時間（例：09:00）\n未入力でもOK", "");
    const end = prompt("終了時間（例：17:00）\n未入力でもOK", "");

    const categoryInput = prompt(
        "カテゴリを選択してください\n1：アルバイト\n2：プライベート\n3：学校",
        "2"
    );

    const categories = {
        "1": "work",
        "2": "private",
        "3": "school"
    };

    const category = categories[categoryInput] || "private";

    events.push({
        id: Date.now(),
        date,
        title,
        start: start || "",
        end: end || "",
        category
    });

    saveEvents();
    refreshAll();
}

// 日付詳細画面
function showDayPage(date) {
    selectedDate = date;

    document.getElementById("dayTitle").textContent =
        date.replaceAll("-", "/");

    const container = document.getElementById("daySchedule");
    container.innerHTML = "";

    const dayEvents = events.filter(e => e.date === date);

    if (dayEvents.length === 0) {
        container.textContent = "予定はありません";
    }

    dayEvents.forEach(event => {
        const item = document.createElement("div");
        item.className = `event-item ${event.category}`;

        item.textContent = event.start || "";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "削除";

        deleteButton.addEventListener("click", () => {
            if (confirm("この予定を削除しますか？")) {
                events = events.filter(e => e.id !== event.id);
                saveEvents();
                showDayPage(date);
                refreshAll();
            }
        });

        item.appendChild(deleteButton);
        container.appendChild(item);
    });

    showPage("dayPage");
}

// シフト入力リストに追加
function addShiftDraft() {
    const date = document.getElementById("shiftDate").value;
    const start = document.getElementById("shiftStart").value;
    const end = document.getElementById("shiftEnd").value;
    const position = document.getElementById("shiftPosition").value;

    if (!date || !start || !end) {
        alert("勤務日・出勤時間・退勤時間を入力してください");
        return;
    }

    shiftDrafts.push({
        date,
        start,
        end,
        position
    });

    renderShiftDrafts();

    document.getElementById("shiftDate").value = "";
    document.getElementById("shiftStart").value = "";
    document.getElementById("shiftEnd").value = "";
    document.getElementById("shiftPosition").value = "";
}

// 入力予定表示
function renderShiftDrafts() {
    const container = document.getElementById("shiftDraftList");
    container.innerHTML = "";

    shiftDrafts.forEach((shift, index) => {
        const item = document.createElement("div");
        item.className = "event-item work";

        const timeText = shift.start && shift.end
    ? `${shift.start}～${shift.end} `
    : "";

item.textContent =
    `${shift.date} ${timeText}${shift.position}`;

        const button = document.createElement("button");
        button.textContent = "削除";

        button.addEventListener("click", () => {
            shiftDrafts.splice(index, 1);
            renderShiftDrafts();
        });

        item.appendChild(button);
        container.appendChild(item);
    });
}

// シフト一括登録
function registerShifts() {
    if (shiftDrafts.length === 0) {
        alert("登録するシフトがありません");
        return;
    }

    shiftDrafts.forEach(shift => {
        events.push({
            id: Date.now() + Math.random(),
            date: shift.date,
            title: shift.position || "アルバイト",
            start: shift.start,
            end: shift.end,
            category: "work"
        });
    });

    saveEvents();

    shiftDrafts = [];
    renderShiftDrafts();
    refreshAll();

    alert("シフトを登録しました！");
}

// シフト一覧
function renderShiftList() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const shifts = events.filter(event => {
        const date = new Date(event.date + "T00:00:00");

        return event.category === "work" &&
            date.getFullYear() === year &&
            date.getMonth() === month;
    });

    let totalMinutes = 0;

shifts.forEach(shift => {
    // 時刻があるシフトだけ勤務時間に加算
    if (!shift.start || !shift.end) return;

    const [sh, sm] = shift.start.split(":").map(Number);
    const [eh, em] = shift.end.split(":").map(Number);

    let minutes = (eh * 60 + em) - (sh * 60 + sm);

    if (minutes < 0) minutes += 1440;

    totalMinutes += minutes;
});

document.getElementById("workDays").textContent =
    `${shifts.length}日`;

document.getElementById("workHours").textContent =
    `${Math.floor(totalMinutes / 60)}時間${totalMinutes % 60}分`;

const container = document.getElementById("shiftList");
container.innerHTML = "";

shifts.sort((a, b) => a.date.localeCompare(b.date));

shifts.forEach(shift => {
    const item = document.createElement("div");
    item.className = "event-item work";

    const timeText = shift.start && shift.end
        ? `${shift.start}～${shift.end} `
        : "";

    item.textContent = `${shift.date} ${timeText}${shift.title}`;

    container.appendChild(item);
});
}

// 全体更新
function refreshAll() {
    renderCalendar();
    renderDailyPreview();
    renderShiftList();
}

// ボタン設定
document.getElementById("prevMonth").addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    refreshAll();
});

document.getElementById("nextMonth").addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    refreshAll();
});

document.getElementById("addEventButton").addEventListener("click", () => {
    addEvent(selectedDate);
});

document.getElementById("addDayEvent").addEventListener("click", () => {
    addEvent(selectedDate);
    showDayPage(selectedDate);
});

document.getElementById("backToCalendar").addEventListener("click", () => {
    showPage("calendarPage");
});

document.getElementById("addShiftButton").addEventListener("click", addShiftDraft);

document.getElementById("registerShiftsButton").addEventListener("click", registerShifts);

document.querySelectorAll(".nav-button").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});
// =================================
// シフト表画像のOCR読み取り
// =================================

// 画像を読み込む
function loadImage(file) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = URL.createObjectURL(file);
    });
}

// 画像を指定範囲で切り出す
async function cropImage(file, left, width) {
    const image = await loadImage(file);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    const startY = Math.floor(image.height * 0.20);

    canvas.width = Math.floor(image.width * width);
    canvas.height = image.height - startY;

    ctx.drawImage(
        image,
        Math.floor(image.width * left),
        startY,
        canvas.width,
        canvas.height,
        0,
        0,
        canvas.width,
        canvas.height
    );

    return canvas;
}
// OCRで読み取った丸数字を通常の数字に変換
function normalizeOcrNumbers(text) {
    const circledNumbers = {
        "⓪": "0",
        "①": "1",
        "②": "2",
        "③": "3",
        "④": "4",
        "⑤": "5",
        "⑥": "6",
        "⑦": "7",
        "⑧": "8",
        "⑨": "9",
        "⑩": "10",
        "⑪": "11",
        "⑫": "12",
        "⑬": "13",
        "⑭": "14",
        "⑮": "15",
        "⑯": "16",
        "⑰": "17",
        "⑱": "18",
        "⑲": "19",
        "⑳": "20",
        "㉑": "21",
        "㉒": "22",
        "㉓": "23",
        "㉔": "24",
        "㉕": "25",
        "㉖": "26",
        "㉗": "27",
        "㉘": "28",
        "㉙": "29",
        "㉚": "30",
        "㉛": "31"
    };

    return text.replace(/[⓪①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳㉑㉒㉓㉔㉕㉖㉗㉘㉙㉚㉛]/g, char => {
        return circledNumbers[char] || char;
    });
}
document.getElementById("readShiftImage").addEventListener("click", async () => {
    const files = document.getElementById("shiftImage").files;
    const status = document.getElementById("ocrStatus");
    const result = document.getElementById("ocrResult");
    const button = document.getElementById("readShiftImage");

    if (files.length === 0) {
        alert("シフト表の画像を選択してください");
        return;
    }

    button.disabled = true;
    result.textContent = "";

    let worker;

    try {
        status.textContent = "OCRエンジンを準備しています...";

        worker = await Tesseract.createWorker("jpn", 1, {
            workerPath: "./ocr/worker.min.js",
            corePath: "./ocr/core/",
            langPath: "./ocr/lang",
            gzip: true,
            logger: message => {
                if (message.status === "recognizing text") {
                    status.textContent =
                        `読み取り中... ${Math.round(message.progress * 100)}%`;
                }
            }
        });

        for (const file of files) {
                            const columns = [
                { name: "日付", left: 0.05, width: 0.23 },
                { name: "シフト", left: 0.28, width: 0.24 },
                { name: "備考", left: 0.52, width: 0.43 }
            ];

            result.textContent += `【${file.name}】\n`;
            const fullResponse = await worker.recognize(file);
            result.textContent += `\n■ 全画面OCR\n${normalizeOcrNumbers(fullResponse.data.text)}\n`;
// 全画面OCRからシフト情報を仮解析
const fullText = normalizeOcrNumbers(fullResponse.data.text);

const datePattern = /(\d{1,2})\s*\/\s*(\d{1,2})/g;
const dateMatches = [...fullText.matchAll(datePattern)];

result.textContent += "\n■ 全画面OCRからのシフト解析\n";

for (let i = 0; i < dateMatches.length; i++) {
    const match = dateMatches[i];
    const nextMatch = dateMatches[i + 1];

    const startIndex = match.index;
    const endIndex = nextMatch ? nextMatch.index : fullText.length;

    const section = fullText.slice(startIndex, endIndex);
// 次の読み取り不完全な日付行があれば、そこで解析を止める
const invalidRow = section.match(/\n\s*\d{4,5}\s*[（(]/);

const cleanSection = invalidRow
    ? section.slice(0, invalidRow.index)
    : section;

    const times = [...cleanSection.matchAll(/\d{1,2}:\d{2}/g)];

let start = "";
let end = "";

if (times.length >= 2) {
    start = times[0][0];
    end = times[1][0];
} else if (/[-－]/.test(cleanSection)) {
    // シフトが「-」の場合は時間なし
} else {
    result.textContent += `${match[0]}：時刻不足\n`;
    continue;
}

const position = cleanSection
    .replace(match[0], "")
    .replace(/\d{1,2}:\d{2}/g, "")
    .replace(/[-－]/g, "")
    .replace(/\s+/g, "")
    .trim();

        const month = Number(match[1]);
    const day = Number(match[2]);

    let year = currentDate.getFullYear();

    // 12月と1月をまたぐ場合の年補正
    const currentMonth = currentDate.getMonth() + 1;

    if (currentMonth === 12 && month === 1) {
        year++;
    } else if (currentMonth === 1 && month === 12) {
        year--;
    }

    // 日付が正しいか確認
    const checkDate = new Date(year, month - 1, day);

    if (
        month < 1 || month > 12 ||
        checkDate.getMonth() !== month - 1 ||
        checkDate.getDate() !== day
    ) {
        continue;
    }

    // 曜日表示を除去
    const cleanPosition = position
        .replace(/[（(]\s*[日月火水木金土]\s*[）)]/g, "");

    const date =
        `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    // 登録候補に追加
    shiftDrafts.push({
        date,
        start,
        end,
        position: cleanPosition
    });

    const timeText = start && end ? `${start}～${end}` : "時間なし";

        result.textContent +=
        `${month}/${day}　${timeText}　${cleanPosition}\n`;
}

renderShiftDrafts();

const columnResults = {};
            for (const column of columns) {
                status.textContent =
                    `${file.name}：${column.name}を読み取り中...`;

                const canvas = await cropImage(
                    file,
                    column.left,
                    column.width
                );

                let ocrCanvas = canvas;

if (column.name === "日付") {
    ocrCanvas = document.createElement("canvas");
    ocrCanvas.width = canvas.width * 2;
    ocrCanvas.height = canvas.height * 2;

    const ctx = ocrCanvas.getContext("2d");
    ctx.drawImage(
        canvas,
        0, 0,
        ocrCanvas.width,
        ocrCanvas.height
    );
}


const response = await worker.recognize(ocrCanvas);
                result.textContent += "\n■ 座標データ確認\n" +
    JSON.stringify(response.data.words.slice(0, 5).map(word => ({
        text: normalizeOcrNumbers(word.text),
        bbox: word.bbox
    })), null, 2) + "\n";
                

                const normalizedText = normalizeOcrNumbers(response.data.text);
                columnResults[column.name] = response.data.lines.map(line =>
    normalizeOcrNumbers(line.text)
);
                console.log("OCR生データ:", response.data.text, "変換後:", normalizedText);

                result.textContent +=
                    `\n■ ${column.name}\n${normalizedText}\n`;
            }
result.textContent += "\n■ 列ごとの読み取り結果\n";

for (const column of columns) {
    result.textContent +=
        `\n【${column.name}】${columnResults[column.name].length}行\n` +
        columnResults[column.name].join("\n") + "\n";
}
   
            result.textContent += "\n--------------------\n\n";
        }

        status.textContent = "3項目の読み取りが完了しました！";

    } catch (error) {
        console.error(error);
        status.textContent = "読み取りに失敗しました。";
        alert("OCRエラーが発生しました。");

    } finally {
        if (worker) {
            await worker.terminate();
        }

        button.disabled = false;
    }
});
// 初期表示
refreshAll();

// オフライン機能登録
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js");
    });
}