
// العناصر الرئيسية من HTML
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherResult = document.getElementById('weatherResult');
const historyList = document.getElementById('historyList');

// تحميل سجل عمليات البحث الأخيرة عند فتح الصفحة
document.addEventListener('DOMContentLoaded', loadRecentSearches);

// تنفيذ البحث عند الضغط على زر بحث
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city !== '') {
        getWeather(city);
    }
});

// تنفيذ البحث عند الضغط على زر Enter في حقل الإدخال
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city !== '') {
            getWeather(city);
        }
    }
});

// جلب بيانات الطقس عبر Fetch API
async function getWeather(city) {
    try {
        weatherResult.innerHTML = 'جاري تحميل البيانات...';
        
        // استدعاء واجهة مجانية للطقس (wttr.in) بترجيع بيانات JSON
        const response = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);
        
        if (!response.ok) {
            throw new Error('تعذر جلب البيانات أو المدينة غير موجودة');
        }

        const data = await response.json();
        displayWeather(city, data);
        saveSearch(city);
    } catch (error) {
        weatherResult.innerHTML = `<p style="color:red;">خطأ: ${error.message}</p>`;
    }
}

// عرض بيانات الطقس داخل الواجهة
function displayWeather(cityName, data) {
    const current = data.current_condition;
    const tempC = current.temp_C;
    const weatherDesc = current.weatherDesc.value;
    const humidity = current.humidity;

    weatherResult.innerHTML = `
        <h2>${cityName}</h2>
        <p style="font-size: 24px; font-weight: bold; margin: 8px 0;">${tempC}° م</p>
        <p>الحالة: ${weatherDesc}</p>
        <p>الرطوبة: ${humidity}%</p>
    `;
}

// حفظ البحث في التخزين المحلي localStorage
function saveSearch(city) {
    let searches = JSON.parse(localStorage.getItem('recentSearches')) || [];
    
    // منع تكرار اسم المدينة ووضع البحث الجديد في البداية
    searches = searches.filter(item => item.toLowerCase() !== city.toLowerCase());
    searches.unshift(city);
    
    // الاحتفاظ بآخر 5 عمليات بحث فقط
    if (searches.length > 5) {
        searches.pop();
    }

    localStorage.setItem('recentSearches', JSON.stringify(searches));
    loadRecentSearches();
}

// عرض عمليات البحث الأخيرة من localStorage
function loadRecentSearches() {
    const searches = JSON.parse(localStorage.getItem('recentSearches')) || [];
    historyList.innerHTML = '';

    if (searches.length === 0) {
        historyList.innerHTML = '<li style="cursor:default; color:#888;">لا توجد عمليات بحث سابقة</li>';
        return;
    }

    searches.forEach(city => {
        const li = document.createElement('li');
        li.textContent = city;
        li.addEventListener('click', () => {
            cityInput.value = city;
            getWeather(city);
        });
        historyList.appendChild(li);
    });
}