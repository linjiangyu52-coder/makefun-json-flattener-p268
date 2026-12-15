# makefun-json-flattener-p268

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/linjiangyu52-coder/makefun-json-flattener-p268/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/linjiangyu52-coder/makefun-json-flattener-p268/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Trie-cached sparse dotted-CSV flattener: one `JSON.parse`, a key-path trie
that caches each dotted column name and index, rows kept as sparse
`[column, escapedText]` pairs, and comma-run emission after the columns are
sorted in JavaScript's default string order. Reads the single
`/input/<id>.in` JSON array, flattens nested plain objects with `.` keys,
keeps arrays as compact JSON, writes `/output/<id>.out`. All five public
examples pass byte for byte.
