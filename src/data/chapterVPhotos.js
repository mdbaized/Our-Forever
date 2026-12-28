const pad = (number) => String(number).padStart(2, '0');

export const CHAPTER_V_MEMORIES = Array.from(
    { length: 20 },
    (_, index) => ({
        id: `chapter-v-memory-${index + 1}`,
        image: `/images/chapter-v/memory-${pad(index + 1)}.jpeg`,
        title: `Memory ${pad(index + 1)}`,
        date: '',
    })
);