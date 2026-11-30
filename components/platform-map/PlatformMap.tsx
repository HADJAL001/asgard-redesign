"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { Infinity as InfinityIcon, Home, Plus, Search, Moon, Sun, Menu, X, ChevronRight, FolderKanban, GitBranch, Wand2, Bot, Bell, Mail, LayoutGrid, LogOut, Settings, Terminal, type LucideIcon } from "lucide-react"
import { useAuth } from "@/lib/auth-store"
import { useOsgardStore } from "@/lib/store/osgard-store"
import { useTranslation } from "@/lib/i18n/use-translation"
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n"
import { NAV } from "@/components/navbar"
import { ProjectCreateWizard } from "@/components/project-create-wizard"
import { getPlatformSections } from "./hotspots"
import "./apple-workspace.css"

type Destination = { href: string; label: string; Icon: LucideIcon; description?: string }

export function PlatformMap() {
  const { user, logout } = useAuth()
  const { t, locale, setLocale } = useTranslation()
  const router = useRouter()
  const { projects, fetchProjects, loading, error } = useOsgardStore()
  const [dark, setDark] = useState(false)
  const [menu, setMenu] = useState(false)
  const [query, setQuery] = useState("")
  const [wizardOpen, setWizardOpen] = useState(false)

  useEffect(() => {
    const frame = requestAnimationFrame(() => { try { setDark(localStorage.getItem("osgard-apple-theme") === "dark") } catch { /* local storage unavailable */ } })
    void fetchProjects({ skipAuthRedirect: true })
    return () => cancelAnimationFrame(frame)
    // Match ProjectsView's one-shot fetch behavior.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const destinations = useMemo(() => {
    const sections = getPlatformSections(user?.role === "admin")
    const map = new Map<string, Destination>()
    NAV.forEach(({ href, key, Icon }) => map.set(href, { href, label: t(key), Icon }))
    sections.forEach(({ href, label, Icon, description }) => map.set(href, { href, label, Icon, description }))
    const extras: Destination[] = [
      { href: "/settings", label: "Настройки", Icon: Settings },
      { href: "/notifications", label: "Уведомления", Icon: Bell },
      { href: "/messages", label: "Сообщения", Icon: Mail },
      { href: "/dev", label: "Режим разработчика", Icon: Terminal },
    ]
    extras.forEach(item => map.set(item.href, item))
    return [...map.values()].filter(item => item.href !== "/")
  }, [t, user?.role])

  const workRoutes = ["/projects", "/refinements", "/orchestrator", "/cofounder"]
  const ecosystemRoutes = ["/marketplace", "/exchange", "/economy", "/wallet", "/community"]
  const find = (href: string) => destinations.find(item => item.href === href)
  const matches = query.trim().toLocaleLowerCase()
  const routeResults = destinations.filter(item => item.label.toLocaleLowerCase().includes(matches))
  const projectResults = projects.filter(item => item.name.toLocaleLowerCase().includes(matches))
  const name = user?.displayName || user?.username || "OSGARD"

  function toggleTheme() {
    setDark(previous => {
      const next = !previous
      try { localStorage.setItem("osgard-apple-theme", next ? "dark" : "light") } catch { /* no storage */ }
      return next
    })
  }

  function navLink(item?: Destination) {
    if (!item) return null
    return <Link key={item.href} href={item.href} onClick={() => setMenu(false)} className="oa-nav-link"><item.Icon size={19} strokeWidth={1.7} aria-hidden="true" /><span>{item.label}</span></Link>
  }

  return (
    <div className={dark ? "osgard-apple-workspace oa-dark" : "osgard-apple-workspace"}>
      {menu && <button type="button" className="oa-scrim" onClick={() => setMenu(false)} aria-label="Закрыть меню" />}
      <aside className={menu ? "oa-sidebar oa-sidebar-open" : "oa-sidebar"}>
        <Link href="/" className="oa-brand" onClick={() => setMenu(false)}><InfinityIcon size={26} strokeWidth={2.1} /> OSGARD</Link>
        <button type="button" className="oa-close-menu oa-icon" onClick={() => setMenu(false)} aria-label="Закрыть меню"><X size={21} /></button>
        <nav aria-label="Рабочее пространство">
          <p className="oa-nav-heading">Рабочее пространство</p>
          <Link href="/" aria-current="page" className="oa-nav-link oa-active" onClick={() => setMenu(false)}><Home size={19} strokeWidth={1.7} />Главная</Link>
          {workRoutes.map(href => navLink(find(href)))}
          <p className="oa-nav-heading">Экосистема</p>
          {ecosystemRoutes.map(href => navLink(find(href)))}
          <a className="oa-nav-link" href="#oa-sections" onClick={() => setMenu(false)}><LayoutGrid size={19} strokeWidth={1.7} />Все разделы</a>
        </nav>
        <div className="oa-side-footer">
          {navLink(find("/profile"))}
          {navLink(find("/settings"))}
          <label className="oa-language">Язык<select value={locale} onChange={event => setLocale(event.target.value as Locale)}>{LOCALES.map(value => <option key={value} value={value}>{LOCALE_LABELS[value]}</option>)}</select></label>
          <button type="button" className="oa-nav-link" onClick={() => void logout()}><LogOut size={19} strokeWidth={1.7} />Выйти</button>
        </div>
      </aside>

      <header className="oa-top">
        <div className="oa-top-left"><button type="button" className="oa-menu-button oa-icon" aria-label="Меню" aria-expanded={menu} onClick={() => setMenu(!menu)}><Menu size={23} /></button><strong>Главная</strong></div>
        <div className="oa-top-actions">
          <div className="oa-search"><Search size={17} aria-hidden="true" /><input aria-label="Поиск проектов и разделов" placeholder="Поиск" value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === "Escape") setQuery("") }} />
            {matches && <div className="oa-search-results" role="region" aria-label="Результаты поиска">
              {projectResults.map(project => <Link key={"p"+project.id} href={`/projects/${project.id}/workspace`} onClick={() => setQuery("")}>{project.name}<ChevronRight size={15} /></Link>)}
              {routeResults.map(item => <Link key={item.href} href={item.href} onClick={() => setQuery("")}>{item.label}<ChevronRight size={15} /></Link>)}
              {projectResults.length === 0 && routeResults.length === 0 && <p>Ничего не найдено</p>}
            </div>}
          </div>
          <button type="button" className="oa-icon" onClick={toggleTheme} aria-label="Переключить тему" aria-pressed={dark}>{dark ? <Sun size={20} /> : <Moon size={20} />}</button>
          <Link className="oa-icon" href="/notifications" aria-label="Уведомления"><Bell size={20} /></Link>
          <Link className="oa-icon oa-mail" href="/messages" aria-label="Сообщения"><Mail size={20} /></Link>
          <button type="button" className="oa-primary oa-top-create" onClick={() => setWizardOpen(true)}><Plus size={19} />Новый проект</button>
          <Link href="/profile" className="oa-avatar" aria-label={name}>{name.slice(0,1).toUpperCase()}</Link>
        </div>
      </header>

      <div className="oa-content">
        <div className="oa-heading">
          <div><h1>Твоё пространство.</h1><p>Управляй идеями, проектами и развитием продуктов.</p></div>
          <button type="button" className="oa-primary" onClick={() => setWizardOpen(true)}><Plus size={20} />Создать проект</button>
        </div>

        <section className="oa-hero" aria-labelledby="oa-hero-title">
          <div className="oa-hero-copy"><p className="oa-eyebrow">OSGARD Studio</p><h2 id="oa-hero-title">От идеи<br />до результата.</h2><p>Запусти новый проект или продолжи работу над существующим.</p><button type="button" className="oa-white" onClick={() => setWizardOpen(true)}><Plus size={20} />Начать новый проект</button></div>
          <span className="oa-scene-note">NEW WORLD / WORKSPACE</span>
        </section>

        <div className="oa-stat-grid" aria-label="Статистика проектов">
          {[
            { label: "Все проекты", value: projects.length, hint: "В рабочем пространстве" },
            { label: "Артефакты", value: projects.reduce((total, project) => total + (project.artifactCount || 0), 0), hint: "Созданные результаты" },
            { label: "Продано", value: projects.reduce((total, project) => total + (project.sold || 0), 0), hint: "По данным аккаунта" },
          ].map(stat => <section key={stat.label} className="oa-stat"><p>{stat.label}</p><strong>{loading ? "—" : error ? "—" : stat.value}</strong><small>{stat.hint}</small></section>)}
        </div>

        <div className="oa-section-head"><h2>Мои проекты</h2><Link href="/projects">Все проекты <ChevronRight size={18} /></Link></div>
        <div className="oa-columns">
          <section className="oa-panel" aria-label="Мои проекты">
            {loading && projects.length === 0 && <p className="oa-empty" role="status">Загружаем проекты…</p>}
            {error && <div className="oa-empty" role="alert"><p>{error}</p><button type="button" className="oa-primary" onClick={() => void fetchProjects({skipAuthRedirect:true})}>Повторить</button></div>}
            {!loading && !error && projects.length === 0 && <div className="oa-empty"><h3>Твой первый проект</h3><p>Опиши идею, чтобы начать работу.</p><button type="button" className="oa-primary" onClick={() => setWizardOpen(true)}>Создать проект</button></div>}
            {projects.slice(0, 5).map(project => <Link className="oa-project-row" key={project.id} href={`/projects/${project.id}/workspace`}><span className="oa-project-icon"><FolderKanban size={22} strokeWidth={1.7} /></span><span className="oa-project-text"><strong>{project.name}</strong><small>{project.description || "Открыть рабочее пространство"}</small></span><ChevronRight size={18} className="oa-arrow" /></Link>)}
          </section>
          <section className="oa-panel oa-tools"><h3>Инструменты</h3>
            {[
              { href: "/cofounder", label: "AI Cofounder", desc: "Оформить идею в проект", Icon: Bot },
              { href: "/orchestrator", label: "Оркестратор", desc: "Управлять разработкой", Icon: GitBranch },
              { href: "/refinements", label: "Доработки", desc: "Развивать продукты", Icon: Wand2 },
            ].map(item => <Link className="oa-tool-row" href={item.href} key={item.href}><item.Icon size={23} strokeWidth={1.7} /><span><strong>{item.label}</strong><small>{item.desc}</small></span><ChevronRight size={17} className="oa-arrow" /></Link>)}
          </section>
        </div>

        <section id="oa-sections" aria-labelledby="oa-sections-title">
          <div className="oa-section-head"><h2 id="oa-sections-title">Все разделы</h2></div>
          <div className="oa-directory">
            {destinations.map(item => <Link key={item.href} href={item.href}><item.Icon size={22} strokeWidth={1.65} /><span><strong>{item.label}</strong>{item.description && <small>{item.description}</small>}</span><ChevronRight size={16} className="oa-arrow" /></Link>)}
          </div>
        </section>
      </div>
      {wizardOpen && <ProjectCreateWizard initialDescription="" onClose={() => setWizardOpen(false)} onCreated={(projectId: number) => { setWizardOpen(false); router.push(`/projects/${projectId}/workspace`) }} />}
    </div>
  )
}
