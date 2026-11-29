import React, { useEffect, useState } from 'react';

// Edit these entries to name tiers and add upcoming arcs, sagas, or epics.
// Arc numbers here must match arcInfo.number in each Arc JSX file.
export const storyHierarchy = {
  epics: [
    { number: 1, name: 'The Legend of Seven Colours' },
    { number: 2, name: 'Coming Soon' },
    { number: 3, name: 'Coming Soon' },
    { number: 4, name: 'Coming Soon' },
    { number: 5, name: 'Coming Soon' },
  ],
  sagas: [
    { number: 1, name: 'Arcaelis' },
    { number: 2, name: 'Coming Soon' },
    { number: 3, name: 'Coming Soon' },
  ],
  arcs: [
    { number: 1, name: 'Gravity Arc' },
    { number: 2, name: 'Test Arc' },
    { number: 3, name: 'Coming Soon' },
    { number: 4, name: 'Coming Soon' },
    { number: 5, name: 'Coming Soon' },
    { number: 15, name: 'The Halwen Spiral' },
  ],
};

const visibleWindow = (items, activeNumber, limit) => {
  const activeIndex = Math.max(0, items.findIndex((item) => item.number === activeNumber));
  const start = Math.max(0, Math.min(activeIndex - Math.floor(limit / 2), items.length - limit));
  return items.slice(start, start + limit);
};

function TierButtons({ items, activeNumber, limit, prefix, onChoose, omitNumber }) {
  return visibleWindow(items, activeNumber, limit)
    .filter((item) => item.number !== activeNumber && item.number !== omitNumber)
    .map((item) => (
    <button
      key={item.number}
      className={`ch-btn ${item.number === activeNumber ? 'active' : ''}`}
      onClick={() => onChoose(item)}
      title={`${prefix}${item.number}: ${item.name}`}
      aria-label={`${prefix}${item.number}: ${item.name}`}
    >
      {prefix}{item.number}
    </button>
  ));
}

export default function ArcSagaEpicClassifier({
  arcInfos,
  currentArcInfo,
  onSelectArc,
  onNavigateWorld,
  chapterNavigation,
}) {
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 2400);
    return () => window.clearTimeout(timer);
  }, [notice]);
  const findArc = (number) => arcInfos.find((arcInfo) => arcInfo.number === number);
  const selectArc = (item) => {
    const arcInfo = findArc(item.number);
    if (arcInfo) {
      setNotice('');
      onSelectArc(arcInfo);
    } else {
      setNotice(`${item.name === 'Coming Soon' ? 'Coming soon' : item.name}`);
    }
  };
  const selectGroup = (item, tier) => {
    const arcInfo = arcInfos.find((info) => info[tier] === item.number);
    if (arcInfo) {
      setNotice('');
      onSelectArc(arcInfo);
    } else {
      setNotice(`${item.name === 'Coming Soon' ? 'Coming soon' : item.name}`);
    }
  };
  const currentArcName = storyHierarchy.arcs.find((arc) => arc.number === currentArcInfo.number)?.name
    || currentArcInfo.name;
  const currentSaga = storyHierarchy.sagas.find((saga) => saga.number === currentArcInfo.saga);
  const currentEpic = storyHierarchy.epics.find((epic) => epic.number === currentArcInfo.epic);
  const previousArc = [...storyHierarchy.arcs]
    .filter((arc) => arc.number < currentArcInfo.number && findArc(arc.number))
    .sort((a, b) => b.number - a.number)[0];

  return (
    <div className="story-nav-content">
      <div className="story-nav-main">
        <div className="story-current-arc">Arc {currentArcInfo.number}: {currentArcName}</div>
        <div className="story-tier-strip">
          {previousArc && (
            <button
              className="ch-btn story-previous-arc"
              onClick={() => selectArc(previousArc)}
              title={`A${previousArc.number}: ${previousArc.name}`}
            >
              A{previousArc.number}
            </button>
          )}
          <span className="story-active-path">
            E{currentArcInfo.epic}.S{currentArcInfo.saga}.A{currentArcInfo.number}
          </span>
          <div className="chapter-list" aria-label="Chapters">
            {chapterNavigation}
          </div>
          <div className="story-tier-options">
            <span className="story-tier-arcs">
              <TierButtons
                items={storyHierarchy.arcs}
                activeNumber={currentArcInfo.number}
                limit={5}
                prefix="A"
                onChoose={selectArc}
                omitNumber={previousArc?.number}
              />
            </span>
            <span className="story-tier-sagas">
              <TierButtons
                items={storyHierarchy.sagas}
                activeNumber={currentArcInfo.saga}
                limit={3}
                prefix="S"
                onChoose={(item) => selectGroup(item, 'saga')}
              />
            </span>
            <span className="story-tier-epics">
              <TierButtons
                items={storyHierarchy.epics}
                activeNumber={currentArcInfo.epic}
                limit={5}
                prefix="E"
                onChoose={(item) => selectGroup(item, 'epic')}
              />
            </span>
          </div>
        </div>
        {notice && <div className="story-coming-soon" role="status">{notice}</div>}
      </div>
      <div className="story-nav-details">
        <span className="story-saga-detail">Saga {currentArcInfo.saga}: {currentSaga?.name || 'Coming Soon'}</span>
        <span className="story-epic-detail">Epic {currentArcInfo.epic}: {currentEpic?.name || 'Coming Soon'}</span>
        <button className="ch-btn story-world-link" onClick={onNavigateWorld}>World Wiki ↗</button>
      </div>
    </div>
  );
}
