(function () {
    'use strict';
    function each(selector, callback) { Array.prototype.forEach.call(document.querySelectorAll(selector), callback); }
    function stored(key) { try { return localStorage.getItem('switchlab-guide-' + key); } catch (ignore) { return null; } }
    function save(key, value) { try { localStorage.setItem('switchlab-guide-' + key, value); } catch (ignore) {} }
    function add(parent, tag, text) { var node = document.createElement(tag); node.textContent = text; parent.appendChild(node); return node; }
    function normalize(text) { return text.toLowerCase().replace(/[áàä]/g,'a').replace(/[éèë]/g,'e').replace(/[íìï]/g,'i').replace(/[óòö]/g,'o').replace(/[úùü]/g,'u').replace(/ñ/g,'n'); }
    var toggle = document.getElementById('nav-toggle'), sidebar = document.getElementById('sidebar'), appearance = document.getElementById('appearance');
    if (stored('appearance') === 'light') { document.body.classList.add('light'); }
    appearance.onclick = function () { document.body.classList.toggle('light'); save('appearance',document.body.classList.contains('light') ? 'light' : 'dark'); };
    toggle.onclick = function () { var open = !sidebar.classList.contains('is-open'); sidebar.classList.toggle('is-open',open); toggle.setAttribute('aria-expanded',String(open)); };
    document.addEventListener('keydown',function (event) { if (event.key === 'Escape' || event.keyCode === 27) { sidebar.classList.remove('is-open'); toggle.setAttribute('aria-expanded','false'); } });
    each('.checklist',function (list) {
        var checks = list.querySelectorAll('input[type=checkbox]'), key = 'checklist-' + list.getAttribute('data-checklist'), values = [];
        try { values = JSON.parse(stored(key) || '[]'); } catch (ignore) {}
        function update() { var selected = []; Array.prototype.forEach.call(checks,function (check) { selected.push(check.checked); }); save(key,JSON.stringify(selected)); list.querySelector('.check-progress').textContent = selected.filter(function (x) { return x; }).length + ' de ' + checks.length + ' pasos listos. Este avance solo se guarda en este navegador.'; }
        Array.prototype.forEach.call(checks,function (check,index) { check.checked = values[index] === true; check.onchange = update; });
        list.querySelector('.reset-checklist').onclick = function () { Array.prototype.forEach.call(checks,function (check) { check.checked = false; }); update(); }; update();
    });
    each('.play-demo',function (button) {
        var img = button.parentNode.querySelector('img'), poster = img.getAttribute('src');
        button.onclick = function () { var playing = button.getAttribute('aria-pressed') === 'true'; img.src = playing ? poster : button.getAttribute('data-gif'); button.setAttribute('aria-pressed',String(!playing)); button.textContent = playing ? 'Reproducir GIF' : 'Detener GIF'; };
    });
    each('[data-toy]',function (button) {
        button.onclick = function () { var kind = button.getAttribute('data-toy'), active = button.getAttribute('aria-pressed') !== 'true'; button.setAttribute('aria-pressed',String(active)); button.classList.toggle('is-active',active); if (kind === 'mic') { button.querySelector('small').textContent = active ? 'SILENCIADO' : 'CON AUDIO'; } if (kind === 'scene') { button.querySelector('small').textContent = active ? 'PROGRAM · demo' : 'PREVIEW'; } if (kind === 'timer') { button.querySelector('span').textContent = active ? '0:00' : '0:30'; } if (kind === 'light') { button.classList.toggle('is-off',active); button.querySelector('small').textContent = active ? 'APAGADA' : 'ENCENDIDA'; } };
    });
    var search = document.getElementById('catalog-search');
    function revealHash() { var id = decodeURIComponent(window.location.hash.slice(1)), node = document.getElementById(id); if (node && node.classList.contains('action-entry')) { if (search && search.value) { search.value = ''; filter(); } node.open = true; node.scrollIntoView(); } }
    function filter() {
        var query = normalize(search.value.trim()), count = 0;
        each('.action-entry',function (entry) { var match = normalize(entry.textContent).indexOf(query) !== -1; entry.hidden = !match; if (match) { count++; } });
        each('.catalog-category',function (category) { category.hidden = !Array.prototype.some.call(category.querySelectorAll('.action-entry'),function (entry) { return !entry.hidden; }); });
        document.getElementById('search-count').textContent = count + ' acciones encontradas'; document.getElementById('no-results').hidden = count !== 0;
    }
    if (search) { search.oninput = filter; filter(); }
    window.addEventListener('hashchange',revealHash); revealHash();
    var diagnostic = document.getElementById('diagnostic');
    if (diagnostic) {
        var cache = null, generation = 0;
        each('[data-problem]',function (button) { button.onclick = function () {
            var key = button.getAttribute('data-problem'), ticket = ++generation, result = document.getElementById('diagnostic-result');
            each('[data-problem]',function (other) { other.setAttribute('aria-pressed',String(other === button)); });
            function paint(data) { if (ticket !== generation) { return; } var item = data[key]; result.textContent = ''; add(result,'h3',item[0]); var list = add(result,'ol',''); item[1].forEach(function (step) { add(list,'li',step); }); var link = add(result,'a','Abrir la guía paso a paso →'); link.href = item[2]; }
            if (cache) { paint(cache); return; }
            result.textContent = 'Cargando los pasos…'; var xhr = new XMLHttpRequest(); xhr.open('GET','trouble.json',true); xhr.onload = function () { if (xhr.status === 200 || xhr.status === 0 && xhr.responseText) { try { cache = JSON.parse(xhr.responseText); paint(cache); return; } catch (ignore) {} } result.textContent = 'No se pudo cargar el diagnóstico. Consulta las preguntas de esta página y los capítulos USB o Wi-Fi.'; }; xhr.onerror = function () { result.textContent = 'Abre los capítulos USB o Wi-Fi. Si estás leyendo una copia local, tu navegador puede limitar el diagnóstico interactivo.'; }; xhr.send();
        }; });
    }
}());
