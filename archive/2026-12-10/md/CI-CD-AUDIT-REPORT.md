# Аудит CI/CD: `.github/workflows/deploy.yml`
**Репозиторий:** DarkDaro/History-of-Daro  
**Дата аудита:** 2026-12-05  
**Цель:** Технический анализ, выявление слабых мест, рекомендации по улучшению и интеграции проверок UI/UX (стили, анимации, эффекты).

---

## ✅ Сильные стороны (Что уже сделано хорошо)
1. **Актуальные версии экшенов**: Используются `@v4` и `@v5` (checkout, setup-node, configure-pages, deploy-pages), что обеспечивает безопасность и совместимость.
2. **Гранулярные права**: Блок `permissions` настроен по принципу наименьших привилегий (`contents: read`, `pages: write`, `id-token: write`).
3. **Управление конкурентностью**: `concurrency` с группой `github-pages` и `cancel-in-progress: true` предотвращает лишние траты минут при частых пушах.
4. **Умный расчет `basePath`**: Скрипт динамически определяет, нужен ли префикс репозитория, что делает конфиг универсальным для `.github.io` и проектных страниц.
5. **Качественные гейты**: Наличие шагов `Smoke static output` и `Audit internal links` *до* деплоя — отличная практика, предотвращающая выкладку битого сайта (ловит то, что не видят типы/линтер).

---

## ⚠️ Слабые места и чего не хватает
1. **Отсутствие кэширования зависимостей**:  
   `npm install` выполняется с нуля каждый раз. Это замедляет сборку и тратит ресурсы GitHub Actions.
2. **Использование `npm install` вместо `npm ci`**:  
   В CI/CD всегда рекомендуется `npm ci` для детерминированной установки строго по `package-lock.json` (исключает случайные апдейты минорных версий).
3. **Отсутствие явной очистки перед сборкой**:  
   Если фреймворк не очищает папку `out` полностью, могут остаться артефакты предыдущих сборок, что приведет к "мусору" на проде.
4. **Нет уведомлений о сбоях**:  
   При падении пайплайна нет автоматического создания GitHub Issue или уведомления, чтобы разработчик сразу узнал о проблеме.
5. **Хардкод версии Node.js**:  
   `node-version: 22` задан жестко. Лучше синхронизировать с `.nvmrc` или полем `engines` в `package.json`, чтобы избежать дрейфа окружений.

---

## 🚀 Что можно улучшить и добавить (Технический план)

### 1. Оптимизация скорости и надежности (Обязательно)
```yaml
- uses: actions/setup-node@v4
  with:
    node-version-file: '.nvmrc' # Или node-version: 22, но с привязкой к файлу
    cache: 'npm' # Включает кэширование node_modules

- name: Install dependencies
  run: npm ci # Вместо npm install
```

### 2. Добавление Lighthouse CI (Контроль производительности и стилей)
Чтобы анимации и визуальные эффекты не ломали производительность, добавьте автоматическую проверку перед деплоем:
```yaml
- name: Lighthouse CI
  uses: treosh/lighthouse-ci-action@v12
  with:
    configPath: './lighthouserc.json'
    uploadArtifacts: true
    temporaryPublicStorage: true
```
*(Требует создания `lighthouserc.json` с порогами для Performance, Accessibility, Best Practices, SEO).*

### 3. Автоматическое создание Issue при ошибке
```yaml
- name: Create Issue on Failure
  if: failure()
  uses: JasonEtco/create-an-issue@v2
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
  with:
    filename: .github/ISSUE_TEMPLATE/ci-failure.md
```

### 4. Линтинг самих workflow-файлов
Добавьте шаг с `actionlint` для проверки синтаксиса и лучших практик YAML прямо в PR:
```yaml
- name: Lint GitHub Actions workflows
  uses: reviewdog/action-actionlint@v1
  with:
    reporter: github-check
```

---

## 🎨 Эффекты, стили и анимации: как интегрировать в пайплайн
Поскольку вы упомянули визуальную часть, вот как CI/CD может её контролировать и "покрутить":

1. **Visual Regression Testing (Playwright)**:  
   Добавьте шаг, который делает скриншоты ключевых страниц и сравнивает их с эталоном. Если анимация или стиль изменились непреднамеренно (например, съехал z-index или сломался transition), пайплайн предупредит.
```yaml
   - name: Install Playwright
     run: npx playwright install --with-deps
   - name: Run Visual Tests
     run: npm run test:visual
```
2. **Проверка доступности анимаций (`prefers-reduced-motion`)**:  
   Добавьте в ваш существующий `scripts/check-content.mjs` проверку через регулярные выражения или AST, что в CSS/JS-коде учитывается медиа-запрос `@media (prefers-reduced-motion: reduce)`. Это профессиональный штрих для любого современного сайта.
3. **Бейджи в README**:  
   Добавьте бейдж статуса сборки в `README.md` для визуальной завершенности репозитория:  
   `![Deploy Status](https://github.com/DarkDaro/History-of-Daro/actions/workflows/deploy.yml/badge.svg)`

---

## 📋 Итоговый чек-лист для агента автоматизации
- [ ] Заменить `npm install` на `npm ci`.
- [ ] Добавить `cache: 'npm'` в шаг `setup-node`.
- [ ] Добавить шаг явной очистки `rm -rf out` перед `build:static` (для страховки).
- [ ] Интегрировать `lighthouse-ci-action` для контроля качества UI/UX и анимаций.
- [ ] Настроить `actionlint` для валидации YAML-файлов.
- [ ] Добавить бейдж статуса workflow в `README.md` репозитория.
- [ ] (Опционально) Настроить уведомление о падении через создание Issue.

---
*Сгенерировано для передачи агенту автоматизации. Формат: Markdown. Текущая дата: 2026-12-05.*
