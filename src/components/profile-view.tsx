"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  ArrowUpRight, Check, ChevronRight, Download, Heart, History,
  Info, Mail, Pencil, RotateCcw, Shield, X,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  clearDownloads, clearLiked, clearRecentlyViewed, resetLibrary,
  updateSettings, useDownloads, useHistory, useLiked, useSettings,
  type LibraryEntry, type LikedEntry, type RecentEntry,
} from "@/lib/library";
import { posterUrl } from "@/lib/tmdb-shared";
import { clearDeferredInstallPrompt, getDeferredInstallPrompt, type AppInstallPrompt } from "@/components/route-tracker";

const FEEDBACK_EMAIL = "";
const VERSION = "0.1.0";
type ConfirmAction = "history" | "liked" | "downloads" | "reset" | null;
const ICON_SIZE = 16;

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}
function timeLabel(timestamp: number) {
  const days = Math.floor((Date.now() - timestamp) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
}
function Poster({ path, title, dataSaver }: { path: string | null; title: string; dataSaver: boolean }) {
  const poster = posterUrl(path, dataSaver ? "w185" : "w342");
  return (
    <span className="poster">
      {poster ? <Image src={poster} alt={title} fill sizes="(max-width: 430px) 30vw, 126px" className="object-cover" /> : <span className="poster-fallback">{title}</span>}
    </span>
  );
}

export function ProfileView() {
  const downloads = useDownloads();
  const liked = useLiked();
  const history = useHistory();
  const settings = useSettings();
  const { theme, setTheme } = useTheme();
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("Guest");
  const [confirm, setConfirm] = useState<ConfirmAction>(null);
  const [installEvent, setInstallEvent] = useState<AppInstallPrompt | null>(null);
  const [installing, setInstalling] = useState(false);
  const [iosInstallHint, setIosInstallHint] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setNameDraft(settings.displayName);
    setTheme(settings.theme);
  }, [settings?.displayName, settings?.theme, setTheme]);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      setInstallEvent((event as CustomEvent<Event>).detail as AppInstallPrompt);
    };
    const ua = navigator.userAgent;
    setIosInstallHint(/iphone|ipad|ipod/i.test(ua) && !("standalone" in navigator && (navigator as Navigator & { standalone?: boolean }).standalone));
    setInstallEvent(getDeferredInstallPrompt());
    window.addEventListener("shadowplay:install-available", onPrompt);
    return () => window.removeEventListener("shadowplay:install-available", onPrompt);
  }, []);

  function saveName() {
    const displayName = nameDraft.trim() || "Guest";
    updateSettings({ displayName });
    setNameDraft(displayName);
    setEditingName(false);
    toast.success("Name saved.");
  }

  function applyTheme(value: string) {
    if (value !== "light" && value !== "dark" && value !== "system") return;
    updateSettings({ theme: value });
    setTheme(value);
  }

  function confirmClear() {
    if (confirm === "history") { clearRecentlyViewed(); toast.success("History cleared."); }
    if (confirm === "liked") { clearLiked(); toast.success("Liked titles cleared."); }
    if (confirm === "downloads") { clearDownloads(); toast.success("Downloads cleared."); }
    if (confirm === "reset") { resetLibrary(); setTheme("light"); setNameDraft("Guest"); toast.success("Library reset."); }
    setConfirm(null);
  }

  async function installApp() {
    if (!installEvent) return;
    setInstalling(true);
    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === "accepted") toast.success("Shadow Play installed.");
      else toast("Install prompt dismissed.");
      clearDeferredInstallPrompt();
      setInstallEvent(null);
    } catch {
      toast.error("Could not open the install prompt. Use your browser menu to install.");
    } finally { setInstalling(false); }
  }

  const dataSaver = settings?.dataSaver ?? false;
  const recentItems = (history ?? []).slice(0, 10);
  const confirmCopy: Record<Exclude<ConfirmAction, null>, { title: string; description: string }> = {
    history: { title: "Clear viewing history?", description: "This removes every title from your recently viewed history." },
    liked: { title: "Clear liked titles?", description: "This removes all titles saved in your Liked collection." },
    downloads: { title: "Clear downloads?", description: "This removes all saved items from your Downloads list." },
    reset: { title: "Reset everything?", description: "This clears downloads, liked titles, viewing history and settings. Your display name will return to Guest." },
  };

  return (
    <div className="profile-page profile-redesign">
      <header className="library-profile-header" aria-label="Profile">
        <span className="library-avatar" aria-hidden>{(settings?.displayName || "Guest").trim().charAt(0).toUpperCase() || "G"}</span>
        <div className="library-name-wrap">
          {editingName ? (
            <form className="library-name-form" onSubmit={(event) => { event.preventDefault(); saveName(); }}>
              <label className="sr-only" htmlFor="library-display-name">Display name</label>
              <input id="library-display-name" value={nameDraft} maxLength={32} autoFocus onChange={(event) => setNameDraft(event.target.value)} />
              <button type="submit" className="library-name-save" aria-label="Save display name"><Check size={ICON_SIZE} strokeWidth={1.8} /></button>
              <button type="button" className="library-name-cancel" aria-label="Cancel editing name" onClick={() => { setEditingName(false); setNameDraft(settings?.displayName || "Guest"); }}><X size={ICON_SIZE} strokeWidth={1.8} /></button>
            </form>
          ) : (
            <>
              <h1>{settings?.displayName || "Guest"}</h1>
              <button type="button" className="library-edit-name" onClick={() => setEditingName(true)}>
                Edit name <Pencil size={ICON_SIZE} strokeWidth={1.8} aria-hidden />
              </button>
            </>
          )}
        </div>
      </header>

      <nav className="library-stats" aria-label="Your library">
        <button type="button" onClick={() => scrollToSection("profile-downloads")}><strong>{downloads?.length ?? 0}</strong><span>Downloads</span></button>
        <button type="button" onClick={() => scrollToSection("liked")}><strong>{liked?.length ?? 0}</strong><span>Liked</span></button>
        <button type="button" onClick={() => scrollToSection("history")}><strong>{history?.length ?? 0}</strong><span>History</span></button>
      </nav>

      <section className="profile-section" id="history" aria-labelledby="history-title">
        <div className="profile-section-heading">
          <h2 id="history-title">Recently viewed</h2>
          <div className="profile-heading-actions">
            {(history?.length ?? 0) > 0 ? <button type="button" className="profile-text-action" onClick={() => setConfirm("history")}>Clear</button> : null}
            <Link href="/trending" className="profile-see-all">See all <ChevronRight size={ICON_SIZE} strokeWidth={1.8} aria-hidden /></Link>
          </div>
        </div>
        {history === null ? (
          <div className="profile-poster-row profile-poster-skeleton" aria-label="Loading recent titles">
            {Array.from({ length: 4 }, (_, index) => <span key={index} />)}
          </div>
        ) : recentItems.length ? (
          <div className="profile-poster-row">
            {recentItems.map((entry: RecentEntry) => (
              <Link href={`/title/${entry.type}/${entry.id}/trailer`} className="profile-poster-card" key={`${entry.type}-${entry.id}`}>
                <Poster path={entry.posterPath} title={entry.title} dataSaver={dataSaver} />
                <span className="profile-poster-title">{entry.title}</span>
                <span className="profile-poster-meta">{timeLabel(entry.viewedAt)}</span>
              </Link>
            ))}
          </div>
        ) : <p className="profile-empty-inline">Titles you view will appear here.</p>}
      </section>

      <section className="profile-section" id="profile-downloads" aria-labelledby="downloads-title">
        <div className="profile-section-heading"><h2 id="downloads-title">Downloads</h2><Link href="/downloads" className="profile-see-all">Open list <ChevronRight size={ICON_SIZE} strokeWidth={1.8} aria-hidden /></Link></div>
        {downloads === null ? <div className="profile-download-skeleton" aria-label="Loading downloads"><span /><span /></div> : downloads.length ? (
          <div className="profile-download-preview">
            {(downloads as LibraryEntry[]).slice(0, 3).map((entry) => <Link key={`${entry.type}-${entry.id}`} href={`/title/${entry.type}/${entry.id}/trailer`}><Poster path={entry.posterPath} title={entry.title} dataSaver={dataSaver} /><span>{entry.title}</span></Link>)}
          </div>
        ) : <p className="profile-empty-inline">Saved titles will appear here.</p>}
      </section>

      <section className="profile-section" id="liked" aria-labelledby="liked-title">
        <div className="profile-section-heading"><h2 id="liked-title">Liked titles</h2>{liked && liked.length > 0 ? <span className="profile-count">{liked.length}</span> : null}</div>
        {liked === null ? (
          <div className="profile-liked-skeleton" aria-label="Loading liked titles">{Array.from({ length: 6 }, (_, index) => <span key={index} />)}</div>
        ) : liked.length ? (
          <ul className="profile-liked-grid">
            {(liked as LikedEntry[]).map((entry) => <li key={`${entry.type}-${entry.id}`}><Link href={`/title/${entry.type}/${entry.id}/trailer`}><Poster path={entry.posterPath} title={entry.title} dataSaver={dataSaver} /><span className="profile-poster-title">{entry.title}</span><span className="profile-poster-meta">{entry.type === "movie" ? "Movie" : "Series"}</span></Link></li>)}
          </ul>
        ) : <div className="profile-empty-state"><p>Your liked titles will be saved here.</p><Link href="/movies">Browse movies <ArrowUpRight size={ICON_SIZE} strokeWidth={1.8} aria-hidden /></Link></div>}
      </section>

      <section className="profile-section" aria-labelledby="settings-title">
        <h2 className="profile-section-title" id="settings-title">Settings</h2>
        <div className="profile-settings-group">
          <div className="profile-setting-row">
            <span className="profile-setting-icon"><Info size={ICON_SIZE} strokeWidth={1.8} aria-hidden /></span><span className="profile-setting-label">Appearance</span>
            <ToggleGroup type="single" value={settings?.theme ?? "light"} onValueChange={applyTheme} aria-label="Appearance theme" className="profile-theme-group">
              <ToggleGroupItem value="light" aria-label="Light theme">Light</ToggleGroupItem><ToggleGroupItem value="dark" aria-label="Dark theme">Dark</ToggleGroupItem><ToggleGroupItem value="system" aria-label="System theme">System</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="profile-setting-row"><span className="profile-setting-icon"><ArrowUpRight size={ICON_SIZE} strokeWidth={1.8} aria-hidden /></span><span className="profile-setting-label">Autoplay trailers</span><Switch checked={settings?.autoplayTrailers ?? true} onCheckedChange={(checked) => updateSettings({ autoplayTrailers: checked })} aria-label="Autoplay trailers" /></div>
          <div className="profile-setting-row"><span className="profile-setting-icon"><Download size={ICON_SIZE} strokeWidth={1.8} aria-hidden /></span><span className="profile-setting-label">Data saver</span><Switch checked={dataSaver} onCheckedChange={(checked) => updateSettings({ dataSaver: checked })} aria-label="Data saver" /></div>
        </div>
      </section>

      <section className="profile-section" aria-labelledby="data-title">
        <h2 className="profile-section-title" id="data-title">Data</h2>
        <div className="profile-settings-group profile-action-list">
          <ConfirmRow icon={<History size={ICON_SIZE} strokeWidth={1.8} />} label="Clear history" onClick={() => setConfirm("history")} />
          <ConfirmRow icon={<Heart size={ICON_SIZE} strokeWidth={1.8} />} label="Clear liked" onClick={() => setConfirm("liked")} />
          <ConfirmRow icon={<Download size={ICON_SIZE} strokeWidth={1.8} />} label="Clear downloads" onClick={() => setConfirm("downloads")} />
          <ConfirmRow icon={<RotateCcw size={ICON_SIZE} strokeWidth={1.8} />} label="Reset everything" destructive onClick={() => setConfirm("reset")} />
        </div>
      </section>

      {installEvent || iosInstallHint ? <section className="profile-section" aria-labelledby="install-title">
        <h2 className="profile-section-title" id="install-title">Install app</h2>
        <div className="profile-settings-group">
          {installEvent ? <button type="button" className="profile-setting-row profile-setting-button" onClick={() => void installApp()} disabled={installing}><span className="profile-setting-icon"><Download size={ICON_SIZE} strokeWidth={1.8} aria-hidden /></span><span className="profile-setting-label">{installing ? "Opening install prompt…" : "Install Shadow Play"}</span></button> : <p className="profile-install-hint">Share, then Add to Home Screen</p>}
        </div>
      </section> : null}

      <section className="profile-section" aria-labelledby="help-title">
        <h2 className="profile-section-title" id="help-title">Help &amp; About</h2>
        <div className="profile-settings-group profile-action-list">
          <a className="profile-setting-row" href={`mailto:${FEEDBACK_EMAIL}`}><span className="profile-setting-icon"><Mail size={ICON_SIZE} strokeWidth={1.8} aria-hidden /></span><span className="profile-setting-label">Send feedback</span></a>
          <Link className="profile-setting-row" href="/privacy"><span className="profile-setting-icon"><Shield size={ICON_SIZE} strokeWidth={1.8} aria-hidden /></span><span className="profile-setting-label">Privacy policy</span></Link>
          <Link className="profile-setting-row" href="/terms"><span className="profile-setting-icon"><Info size={ICON_SIZE} strokeWidth={1.8} aria-hidden /></span><span className="profile-setting-label">Terms</span></Link>
          <div className="profile-about"><span>About</span><span>Shadow Play · v{VERSION}</span><p>This product uses the TMDB API but is not endorsed or certified by TMDB. <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">The Movie Database</a></p></div>
        </div>
      </section>

      <AlertDialog open={confirm !== null} onOpenChange={(open) => { if (!open) setConfirm(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>{confirm ? confirmCopy[confirm].title : "Confirm"}</AlertDialogTitle><AlertDialogDescription>{confirm ? confirmCopy[confirm].description : ""}</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={confirmClear} className="bg-destructive text-white hover:bg-destructive/90">Confirm</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ConfirmRow({ icon, label, destructive = false, onClick }: { icon: React.ReactNode; label: string; destructive?: boolean; onClick: () => void }) {
  return <button type="button" className={`profile-setting-row profile-setting-button${destructive ? " is-destructive" : ""}`} onClick={onClick}><span className="profile-setting-icon">{icon}</span><span className="profile-setting-label">{label}</span></button>;
}
