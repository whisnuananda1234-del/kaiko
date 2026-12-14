export const motifs = {
  crane: (
    <>
      <path fill="#ffca58" d="M64 83L49 10 93 65 149 29 109 90Z" />
      <path fill="#ff9578" d="M49 10L83 74 64 83Z" />
      <path fill="#fff3d7" d="M4 50L66 69 94 113 62 101Z" />
      <path fill="#ffc4be" d="M4 50L94 113 50 87Z" />
      <path fill="#fb807e" d="M66 69L98 86 149 29 94 113Z" />
      <path fill="#fff5db" d="M94 113L119 36 136 24 154 45 134 37Z" />
      <path fill="#ffc2ac" d="M94 113L119 36 136 24Z" />
      <path fill="#ff986f" d="M136 24L154 45 134 37Z" />
    </>
  ),
  boat: (
    <>
      <path fill="#ffe5a5" d="M77 5L77 84 16 84Z" />
      <path fill="#ffba46" d="M77 5L55 70 16 84Z" />
      <path fill="#fffbeb" d="M82 24L137 83 82 83Z" />
      <path fill="#ffc1b5" d="M82 24L137 83 112 73Z" />
      <path fill="#ff8073" d="M6 88H154L117 115H39Z" />
      <path fill="#ffb593" d="M6 88H91L39 115Z" />
      <path fill="#ffdfbd" d="M91 88L117 115H39Z" />
    </>
  ),
  lotus: (
    <>
      <path fill="#cd4955" d="M80 14L115 65 80 108 45 65Z" />
      <path fill="#ff765d" d="M80 14V108L45 65Z" />
      <path fill="#fff7dd" d="M24 28L80 62 136 28 122 92 80 111 37 91Z" />
      <path fill="#f9ac36" d="M24 28L80 62V111Z" />
      <path fill="#ffcf58" d="M80 62L136 28 80 111Z" />
      <path
        fill="#007b78"
        d="M0 68L49 75 80 111 112 75 160 68 118 110 80 116 42 110Z"
      />
      <path fill="#5db5a8" d="M0 68L49 75 80 111ZM80 111L112 75 160 68Z" />
    </>
  ),
};

export function Origami({ motif }: { motif: keyof typeof motifs }) {
  return (
    <svg className="origami" viewBox="0 0 160 125" aria-hidden="true">
      {motifs[motif]}
    </svg>
  );
}
