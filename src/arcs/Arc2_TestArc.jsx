import React from 'react';

export const arcInfo = {
  number: 2,
  saga: 1,
  epic: 1,
  name: 'Test Arc',
  storyTitle: 'The Legend of Seven Colours',
  subtitle: 'A short chapter to test Arc navigation.',
  seriesLabel: 'A Web Novel of the World of Zephyr',
  worldTag: 'Arc II — Test Arc',
};

export const chapters = [
  {
    id: 'arc2-test-ch1',
    number: 1,
    numberText: 'Chapter One',
    title: 'A New Path',
    epigraph: '',
    sideImages: [],
    content: () => (
      <div className="prose">
        <p>This short test chapter confirms that Arc 2 opens in the reader.</p>
      </div>
    ),
  },
];
