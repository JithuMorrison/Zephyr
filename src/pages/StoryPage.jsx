import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TitleScreen from '../components/story/TitleScreen';
import ChapterReader from '../components/story/ChapterReader';
import EntityLinkDialog from '../components/story/EntityLinkDialog';
import ArcSagaEpicClassifier from '../saga_epic/ArcSagaEpicClassifier';
import { arcInfo as gravityArcInfo, chapters as gravityChapters, worldIntro as GravityWorldIntro } from '../arcs/Arc1_GravityArc';
import { arcInfo as halwenArcInfo, chapters as halwenChapters } from '../arcs/Arc15_HalwenSpiral';
import { arcInfo as testArcInfo, chapters as testArcChapters } from '../arcs/Arc2_TestArc';
import '../styles/story.css';

const arcChapters = [
  ...gravityChapters.map((chapter) => ({ ...chapter, arcInfo: gravityArcInfo })),
  ...testArcChapters.map((chapter) => ({ ...chapter, arcInfo: testArcInfo })),
  ...halwenChapters.map((chapter) => ({ ...chapter, arcInfo: halwenArcInfo })),
];
const arcInfos = [...new Map(arcChapters.map((chapter) => [chapter.arcInfo.number, chapter.arcInfo])).values()];
const arcGroups = arcChapters.reduce((groups, chapter, index) => {
  const lastGroup = groups[groups.length - 1];
  if (lastGroup?.arcInfo === chapter.arcInfo) {
    lastGroup.indices.push(index);
  } else {
    groups.push({ arcInfo: chapter.arcInfo, indices: [index] });
  }
  return groups;
}, []);
const StoryPage = () => {
  const navigate = useNavigate();
  const [started, setStarted] = useState(false);
  const [currentChapterIdx, setCurrentChapterIdx] = useState(() => {
    const saved = Number.parseInt(localStorage.getItem('zephyr_last_chapter') || '0', 10);
    const lastChapterIdx = Math.max(0, arcChapters.length - 1);
    return Number.isFinite(saved) ? Math.min(Math.max(saved, 0), lastChapterIdx) : 0;
  });
  const [maxRead, setMaxRead] = useState(() => {
    const saved = localStorage.getItem('zephyr_max_chapter');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [dialogEntity, setDialogEntity] = useState(null);

  useEffect(() => {
    localStorage.setItem('zephyr_last_chapter', currentChapterIdx.toString());
    const currentChapterNum = currentChapterIdx + 1;
    if (currentChapterNum > maxRead) {
      setMaxRead(currentChapterNum);
      localStorage.setItem('zephyr_max_chapter', currentChapterNum.toString());
    }
  }, [currentChapterIdx, maxRead]);

  // Scroll to top when changing chapters
  useEffect(() => {
    if (started) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentChapterIdx, started]);

  const handleBegin = () => {
    setStarted(true);
  };

  const handleEntityClick = (id, name) => {
    setDialogEntity({ id, name });
  };

  const handleDialogContinue = () => {
    setDialogEntity(null);
  };

  const handleDialogViewInfo = () => {
    // Navigate to World Wiki with the entity ID selected
    navigate(`/world?entity=${dialogEntity.id}`);
  };

  if (!started) {
    return (
      <div className="story-page">
        <TitleScreen 
          arcInfo={gravityArcInfo} 
          onBegin={handleBegin} 
          totalChapters={arcChapters.length}
          lastReadIdx={currentChapterIdx}
          chapters={arcChapters}
          maxRead={maxRead}
          setMaxRead={setMaxRead}
        />
      </div>
    );
  }

  const currentChapter = arcChapters[currentChapterIdx];
  const currentArc = arcGroups.find((group) => group.arcInfo === currentChapter.arcInfo);
  const chapterInArc = currentArc.indices.indexOf(currentChapterIdx);
  const chapterWindowStart = Math.max(0, Math.min(chapterInArc - 2, currentArc.indices.length - 5));
  const visibleChapterIndices = currentArc.indices.slice(chapterWindowStart, chapterWindowStart + 5);

  return (
    <div className="story-page">
      <nav className="chapter-nav">
        <button className="ch-btn story-title-link" onClick={() => setStarted(false)}>
          ← Title
        </button>
        <ArcSagaEpicClassifier
          arcInfos={arcInfos}
          currentArcInfo={currentChapter.arcInfo}
          chapterNavigation={visibleChapterIndices.map((i) => {
            const ch = arcChapters[i];
            return (
              <button
                key={`${i}-${ch.id || ch.number}`}
                className={`ch-btn ${i === currentChapterIdx ? 'active' : ''}`}
                onClick={() => setCurrentChapterIdx(i)}
              >
                {ch.number}
              </button>
            );
          })}
          onSelectArc={(arcInfo) => {
            const firstChapterIndex = arcChapters.findIndex((chapter) => chapter.arcInfo.number === arcInfo.number);
            if (firstChapterIndex >= 0) setCurrentChapterIdx(firstChapterIndex);
          }}
          onNavigateWorld={() => navigate('/world')}
        />
      </nav>

      <main className="novel-body">
        {currentChapterIdx === 0 && <GravityWorldIntro />}
        <ChapterReader 
          chapter={currentChapter}
          currentIndex={currentChapterIdx}
          totalChapters={arcChapters.length}
          onPrev={() => setCurrentChapterIdx(prev => Math.max(0, prev - 1))}
          onNext={() => setCurrentChapterIdx(prev => Math.min(arcChapters.length - 1, prev + 1))}
          onEntityClick={handleEntityClick}
        />
      </main>

      <footer>
        <p>Copyright © {new Date().getFullYear()} - The World of Zephyr</p>
      </footer>

      {dialogEntity && (
        <EntityLinkDialog 
          entityId={dialogEntity.id}
          entityName={dialogEntity.name}
          onViewInfo={handleDialogViewInfo}
          onContinue={handleDialogContinue}
        />
      )}
    </div>
  );
};

export default StoryPage;
