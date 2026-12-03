(function exposeBailianSubtitleUtils(root) {
  function compareText(text) {
    return text.normalize("NFKC").toLowerCase().replace(/[\s\p{P}]+/gu, "");
  }

  function uniqueTimedItems(items) {
    const ordered = [...items].sort((left, right) => left.from - right.from || left.to - right.to);
    const latestByText = new Map();
    return ordered.filter((item) => {
      const key = compareText(item.text) || item.text;
      const previous = latestByText.get(key);
      if (previous) {
        const shorterDuration = Math.min(previous.to - previous.from, item.to - item.from);
        const overlap = Math.min(previous.to, item.to) - item.from;
        if (overlap > 0 && overlap >= shorterDuration * 0.6 &&
            item.from - previous.from <= Math.max(0.08, shorterDuration * 0.25)) return false;
      }
      latestByText.set(key, item);
      return true;
    });
  }

  function removeRapidRepeat(cue) {
    const clauses = cue.text.match(/[^。！？!?]+[。！？!?]*|[。！？!?]+/gu);
    if (!clauses || clauses.length < 3) return cue;
    const duration = cue.to - cue.from;
    const keys = clauses.map(compareText);
    const kept = [];
    for (let start = 0; start < clauses.length;) {
      let end = start + 1;
      while (end < clauses.length && keys[start] === keys[end]) end++;
      const repeats = end - start;
      // Older cache entries may already contain several copies inside a single cue.
      const tooFastToBeSpeech = keys[start].length * repeats > duration * 18;
      if (repeats >= 3 && keys[start].length >= 6 && tooFastToBeSpeech) kept.push(clauses[start]);
      else kept.push(...clauses.slice(start, end));
      start = end;
    }
    return kept.length === clauses.length ? cue : { ...cue, text: kept.join("") };
  }

  function normalizeCues(cues) {
    return uniqueTimedItems(cues.map(removeRapidRepeat));
  }

  root.BailianSubtitleUtils = Object.freeze({ uniqueTimedItems, normalizeCues });
})(globalThis);
