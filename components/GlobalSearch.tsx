
"use client";

import {
  useState,
  useEffect,
  useRef,
} from "react";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

import {
  Search,
  SearchX,
  Loader2,
  X,
  BriefcaseBusiness,
  CalendarDays,
  LayoutDashboard,
  ArrowUpRight,
  Command,
  ArrowUp,
  ArrowDown,
  CornerDownLeft,
  AlertCircle,
  History,
Trash2,
} from "lucide-react";

import {
  searchCloudWorkspace,
  getAccountSearchHistory,
  addAccountRecentSearch,
  removeAccountRecentSearch,
  clearAccountSearchHistory,
  SEARCH_HISTORY_EVENT,
  type SearchResult,
  type SearchCategory,
} from "@/lib/search";

// CATEGORY CONFIGURATION

const categories: SearchCategory[] = [
  "Applications",
  "Interviews",
  "Pages",
];

const categoryIcons = {
  Applications: BriefcaseBusiness,
  Interviews: CalendarDays,
  Pages: LayoutDashboard,
};

const categoryStyles = {
  Applications:
    "bg-emerald-50 text-emerald-600",

  Interviews:
    "bg-blue-50 text-blue-600",

  Pages:
    "bg-violet-50 text-violet-600",
};

export default function GlobalSearch() {
  const router = useRouter();

  // SEARCH STATE

  const [open, setOpen] = useState(false);

  const [query, setQuery] = useState("");
  const [recentSearches, setRecentSearches] =
  useState<string[]>([]);

  const [results, setResults] =
    useState<SearchResult[]>([]);

  const [activeIndex, setActiveIndex] =
    useState(0);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resolvedQuery, setResolvedQuery] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const accountRef = useRef<string | null>(null);
  const searching = loading || resolvedQuery !== query;

  // Invalidate private results immediately when the session changes.
  useEffect(() => {
    const supabase = createClient();
    let active = true;
    let version = 0;
    let timer: ReturnType<typeof setTimeout>;
    let observedId: string | null | undefined;

    function resetAccount() {
      accountRef.current = null;
      setUserId(null);
      setOpen(false);
      setQuery("");
      setRecentSearches([]);
      setResults([]);
      setResolvedQuery(null);
      setActiveIndex(0);
      setError("");
      setLoading(false);
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const nextId = session?.user.id ?? null;
        if (nextId === observedId) return;
        observedId = nextId;
        const request = ++version;
        clearTimeout(timer);
        resetAccount();
        if (!nextId) return;
        // Run auth requests outside the auth callback.
        timer = setTimeout(async () => {
          try {
            const { data: { user }, error } = await supabase.auth.getUser();
            if (!active || request !== version || error || user?.id !== nextId) return;
            accountRef.current = nextId;
            setUserId(nextId);
          } catch {
            // Fail closed: do not show private search data.
          }
        }, 0);
      }
    );
    return () => {
      active = false;
      clearTimeout(timer);
      subscription.unsubscribe();
      accountRef.current = null;
    };
  }, []);

  const inputRef =
    useRef<HTMLInputElement>(null);

  const triggerRef =
    useRef<HTMLButtonElement>(null);

  const resultRefs =
    useRef<(HTMLButtonElement | null)[]>([]);

  // OPEN AND CLOSE SEARCH

  function openSearch() {
    if (!accountRef.current) return;
    setQuery("");
    setResolvedQuery(null);
    setActiveIndex(0);
    setOpen(true);
  }

  function closeSearch() {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);

    triggerRef.current?.focus();
  }

  // GLOBAL KEYBOARD SHORTCUT

  useEffect(() => {
    function handleShortcut(
      event: KeyboardEvent
    ) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        if (!accountRef.current) return;

        setResolvedQuery(null);
        setOpen((previous) => !previous);
        setQuery("");
        setActiveIndex(0);
      }

      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener(
      "keydown",
      handleShortcut
    );

    return () =>
      window.removeEventListener(
        "keydown",
        handleShortcut
      );
  }, []);

// LOAD ACCOUNT-SPECIFIC RECENT SEARCH HISTORY
  useEffect(() => {
    if (!open || !userId) return;
    let active = true;
    let requestId = 0;
    const account = userId;

    async function updateHistory() {
      const request = ++requestId;
      try {
        const history = await getAccountSearchHistory();
        if (active && request === requestId && accountRef.current === account) {
          setRecentSearches(history);
        }
      } catch {
        if (active && request === requestId && accountRef.current === account) {
          setRecentSearches([]);
        }
      }
    }

    void updateHistory();
    window.addEventListener(SEARCH_HISTORY_EVENT, updateHistory);
    window.addEventListener("storage", updateHistory);
    return () => {
      active = false;
      window.removeEventListener(SEARCH_HISTORY_EVENT, updateHistory);
      window.removeEventListener("storage", updateHistory);
    };
  }, [open, userId]);

  // FOCUS SEARCH INPUT

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  // LIVE CLOUD SEARCH RESULTS

  useEffect(() => {
    if (!open || !userId) return;
    const account = userId;

    let active = true;
    let requestId = 0;
    let timer: ReturnType<typeof setTimeout>;

    function scheduleSearch() {
      const currentRequest = ++requestId;
      clearTimeout(timer);
      setLoading(true);
      setResults([]);
      setActiveIndex(0);
      setError("");

      timer = setTimeout(async () => {
        try {
          const matches = await searchCloudWorkspace(query);
          if (!active || currentRequest !== requestId || accountRef.current !== account) return;

          setResults(categories.flatMap((category) =>
            matches.filter((result) => result.category === category)
          ));
          setActiveIndex(0);
        } catch (error) {
          if (!active || currentRequest !== requestId || accountRef.current !== account) return;
          console.error("Unable to search workspace:", error);
          setResults([]);
          setError("Unable to search workspace records. Try again.");
        } finally {
          if (active && currentRequest === requestId && accountRef.current === account) {
            setResolvedQuery(query);
            setLoading(false);
          }
        }
      }, query.trim() ? 300 : 0);
    }

    scheduleSearch();
    const events = [
      "careerflow-applications-updated",
      "careerflow-interviews-updated",
      "focus",
    ];
    events.forEach((event) => window.addEventListener(event, scheduleSearch));

    return () => {
      active = false;
      clearTimeout(timer);
      events.forEach((event) => window.removeEventListener(event, scheduleSearch));
    };
  }, [query, open, userId]);

  // SCROLL TO ACTIVE RESULT

  useEffect(() => {
    if (open) {
      resultRefs.current[
        activeIndex
      ]?.scrollIntoView({
        block: "nearest",
      });
    }
  }, [activeIndex, open, results]);

  // OPEN SEARCH RESULT

  function selectResult(
  result: SearchResult
) {
  if (!userId || accountRef.current !== userId || searching) return;
  if (query.trim()) {
    void addAccountRecentSearch(query);
  }

  closeSearch();

  router.push(result.href);
}

  // KEYBOARD NAVIGATION

  function handleNavigation(
    event: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (searching && ["ArrowDown", "ArrowUp", "Enter"].includes(event.key)) {
      event.preventDefault();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();

      if (results.length === 0) return;

      setActiveIndex((previous) =>
        (previous + 1) % results.length
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      if (results.length === 0) return;

      setActiveIndex((previous) =>
        (previous - 1 + results.length) %
        results.length
      );
    }

    if (event.key === "Enter") {
      event.preventDefault();

      const selected =
        results[activeIndex];

      if (selected) {
        selectResult(selected);
      }
    }

    if (event.key === "Escape") {
      closeSearch();
    }
  }

  return (
    <>

      {/* HEADER SEARCH BUTTON */}

      <button
        ref={triggerRef}
        type="button"
        onClick={openSearch}
        disabled={!userId}
        aria-label="Search workspace"
        className="flex w-full max-w-md items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-left text-sm text-slate-500 transition hover:border-emerald-300 hover:bg-white"
      >

        <Search
          size={19}
          className="shrink-0 text-slate-400"
        />

        <span className="hidden flex-1 sm:block">
          Search anything...
        </span>

        <span className="ml-auto hidden items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-medium text-slate-400 md:flex">
          Ctrl + K
        </span>

      </button>

      {/* SEARCH OVERLAY */}

      {open && userId && (
        <div
          onClick={closeSearch}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-slate-950/60 p-4 pt-[12vh] backdrop-blur-sm"
        >

          <section
            role="dialog"
            aria-modal="true"
            aria-label="Global workspace search"
            onClick={(event) =>
              event.stopPropagation()
            }
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >

            {/* SEARCH INPUT */}

            <div className="flex items-center gap-4 border-b border-slate-200 px-5 py-5">

              <Search
                size={25}
                className="shrink-0 text-emerald-600"
              />

              <input
                ref={inputRef}
                value={query}
                onChange={(event) =>
                  setQuery(event.target.value)
                }
                onKeyDown={handleNavigation}
                placeholder="Search applications, interviews, pages..."
                aria-label="Search query"
                autoComplete="off"
                className="min-w-0 flex-1 border-none bg-transparent text-sm outline-none placeholder:text-slate-400 sm:text-base"
              />

              {query && (
                <button
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X size={17} />
                </button>
              )}

              <button
                onClick={closeSearch}
                aria-label="Close search"
                className="rounded-md border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-500"
              >
                ESC
              </button>

            </div>

            {/* SEARCH RESULTS */}

            <div className="max-h-[55vh] overflow-y-auto p-3">

{/* RECENT SEARCHES */}

{!query.trim() && recentSearches.length > 0 && (
  <div className="mb-4 border-b border-slate-200 pb-4">

    <div className="flex items-center justify-between px-3 py-2">

      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
        Recent Searches
      </p>

      <button
        type="button"
        onClick={() => {
          if (accountRef.current === userId) void clearAccountSearchHistory();
        }}
        className="flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-red-500"
      >
        <Trash2 size={13} />
        Clear history
      </button>

    </div>

    <div className="space-y-1">

      {recentSearches.map((item) => (
        <div
          key={item}
          className="group flex items-center gap-2 rounded-xl hover:bg-slate-50"
        >

          <button
            type="button"
            onClick={() => {
              setQuery(item);
              setActiveIndex(0);
              inputRef.current?.focus();
            }}
            className="flex min-w-0 flex-1 items-center gap-3 px-3 py-3 text-left"
          >

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
              <History size={17} />
            </div>

            <span className="truncate text-sm font-medium">
              {item}
            </span>

          </button>

          <button
            type="button"
            aria-label={`Remove search ${item}`}
            onClick={() => {
              if (accountRef.current === userId) void removeAccountRecentSearch(item);
            }}
            className="mr-3 rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500"
          >
            <X size={16} />
          </button>

        </div>
      ))}

    </div>

  </div>
)}


              {!query.trim() && !error && (
                <div className="px-3 pb-3 pt-2 text-xs text-slate-400">
                  Quick navigation
                </div>
                
              )}

              {searching && (
                <div role="status" className="flex items-center justify-center gap-3 p-8 text-sm text-slate-500">
                  <Loader2 size={20} className="animate-spin text-emerald-600" />
                  Searching workspace...
                </div>
              )}

              {!searching && error && (
                <div className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-600">

                  <AlertCircle size={20} />

                  {error}

                </div>
              )}

              {!searching && !error &&
                results.length === 0 && (
                  <div className="flex flex-col items-center px-5 py-12 text-center">

                    <div className="rounded-2xl bg-slate-100 p-5 text-slate-400">

                      <SearchX size={34} />

                    </div>

                    <h3 className="mt-4 font-bold">
                      No results found
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      Try searching for another
                      company, role or keyword.
                    </p>

                  </div>
                )}

              {!searching && categories.map((category) => {
                const categoryResults =
                  results.filter(
                    (result) =>
                      result.category === category
                  );

                if (
                  categoryResults.length === 0
                ) {
                  return null;
                }

                const Icon =
                  categoryIcons[category];

                return (
                  <div
                    key={category}
                    className="mb-3"
                  >

                    <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {category}
                    </p>

                    {categoryResults.map(
                      (result) => {
                        const index =
                          results.findIndex(
                            (item) =>
                              item.id === result.id
                          );

                        const active =
                          index === activeIndex;

                        return (
                          <button
                            key={result.id}
                            ref={(element) => {
                              resultRefs.current[
                                index
                              ] = element;
                            }}
                            onMouseEnter={() =>
                              setActiveIndex(index)
                            }
                            onClick={() =>
                              selectResult(result)
                            }
                            className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition ${
                              active
                                ? "border-emerald-200 bg-emerald-50"
                                : "border-transparent hover:bg-slate-50"
                            }`}
                          >

                            <div
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${categoryStyles[category]}`}
                            >

                              <Icon size={20} />

                            </div>

                            <div className="min-w-0 flex-1">

                              <p className="truncate text-sm font-semibold">
                                {result.title}
                              </p>

                              <p className="mt-1 truncate text-xs text-slate-500">
                                {result.subtitle}
                              </p>

                            </div>

                            <ArrowUpRight
                              size={17}
                              className={
                                active
                                  ? "text-emerald-600"
                                  : "text-slate-400"
                              }
                            />

                          </button>
                        );
                      }
                    )}

                  </div>
                );
              })}

            </div>

            {/* KEYBOARD SHORTCUT FOOTER */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3">

              <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">

                <span className="flex items-center gap-1">

                  <ArrowUp size={13} />

                  <ArrowDown size={13} />

                  Navigate

                </span>

                <span className="flex items-center gap-1">

                  <CornerDownLeft size={13} />

                  Open

                </span>

                <span className="hidden items-center gap-1 sm:flex">

                  <Command size={13} />

                  K to search

                </span>

              </div>

              <span className="text-xs font-medium text-slate-400">

                {searching ? "0" : results.length}{" "}
                {results.length === 1
                  ? "result"
                  : "results"}

              </span>

            </div>

          </section>

        </div>
      )}

    </>
  );
}
