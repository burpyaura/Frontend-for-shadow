export default function SearchLoading() {
  return (
    <div className="dedicated-search-page">
      <div className="search-screen">
        <div className="search-loading-bar animate-pulse" />
        <div className="search-loading-trends animate-pulse" />
        <div className="search-loading-tabs animate-pulse" />
        <div className="search-skeleton-list">
          {Array.from({ length: 6 }, (_, index) => (
            <div className="search-skeleton-row" key={index}>
              <div className="search-skeleton-poster animate-pulse" />
              <div className="search-skeleton-copy">
                <div className="animate-pulse" />
                <div className="animate-pulse" />
                <div className="animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
