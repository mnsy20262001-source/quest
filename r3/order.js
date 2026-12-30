// 学ぶ順番（v206）。教科ごとに、上から順にやると「先に分かっていないと次が分からない」ことが先に来る並び。
// 決め方：①学年は「小学校学習指導要領（平成29年告示）」https://www.mext.go.jp/content/1413522_001.pdf の各学年の内容
//         ②同じ学年の中の順番は、問題を解くのに使う単元（brain.js の PRE）が必ず前に来るように、アプリで決めた
//         ③「まとめ・復習」の単元は、その学年の単元のあと
// app-check/ordercheck.js で、全単元が1回ずつ入っているか・PRE がいつも前にあるかを確かめる。
(function () {
  window.ORDER = {
    math: [
      ['小3', ['time_calc', 'div_rem', 'big_calc']],
      ['小4', ['oku_cho', 'round', 'calc_order', 'calc_law', 'dec_add', 'angle', 'quad', 'line_graph', 'position']],
      ['小5', ['even_odd', 'lcm_gcd', 'frac_basic', 'frac_dec', 'frac_add', 'dec_mul', 'dec_div', 'avg', 'per_unit', 'speed', 'percent', 'buai', 'graph_pct', 'area', 'mitsumori', 'circle', 'solid', 'volume']],
      ['小6', ['frac_mul', 'frac_div', 'moji', 'symmetry', 'area_circle2', 'ratio', 'ratio_use', 'unit_conv', 'scale', 'prop', 'data_rep', 'dosu', 'case_']],
      ['中1', ['seifu_add', 'seifu_mul', 'seifu_pow', 'moji_calc', 'j_value', 'eq1', 'j_eqw', 'prop_jr', 'j_prime', 'j_sector', 'j_solid3', 'j_data']]
    ],
    jp: [
      ['小1・2', ['jp_katakana']],
      ['小3・4', ['jp_buntai', 'jp_gram', 'jp_kosoado', 'jp_conj', 'jp_bushu', 'jp_okuri', 'jp_koji', 'jp_kotowaza', 'jp_yomi2', 'jp_read', 'jp_joho', 'jp_tanka']],
      ['小5・6', ['jp_anto', 'jp_yomi3', 'jp_yomi4', 'jp_imi', 'jp_doukun', 'jp_yomi', 'jp_kaki', 'jp_kaki2', 'jp_juku', 'jp_goku', 'jp_hiyu', 'jp_keigo', 'jp_fact', 'jp_read2', 'jp_long']],
      ['発展（学習指導要領では中3）', ['jp_yoji']]
    ],
    en: [
      ['小5・6', ['en_abc', 'en_aisatsu', 'en_word', 'en_word2', 'en_word3', 'en_word4', 'en_word5', 'en_phrase', 'en_kaimono', 'en_michi', 'en_tsutaeru', 'en_ing', 'en_listen']],
      ['中1', ['en_be', 'en_plural', 'en_do', 'en_3sg', 'en_wh', 'en_pron', 'en_imp', 'en_can', 'en_prog', 'en_past']]
    ],
    sci: [
      ['小3', ['sci_ikimono3', 'sci_taiyo3', 'sci_hikari3', 'sci_kazegomu', 'sci_omosa', 'sci_magnet', 'sci_denki3', 'sci_3', 'sci_3b']],
      ['小4', ['sci_kuki4', 'sci_ondo4', 'sci_denryu4', 'sci_karada4', 'sci_tenki4', 'sci_rain', 'sci_season', 'sci_tsuki4', 'sci_4', 'sci_4b']],
      ['小5', ['sci_hatsuga5', 'sci_tanjo5', 'sci_tenki5', 'sci_nagare5', 'sci_toke5', 'sci_furiko', 'sci_denji5', 'sci_5', 'sci_5b']],
      ['小6', ['sci_nensho6', 'sci_suiyo6', 'sci_matter', 'sci_karada6', 'sci_shokubutsu6', 'sci_kankyo6', 'sci_life', 'sci_teko6', 'sci_lever', 'sci_denki6', 'sci_tochi6', 'sci_tsuki6', 'sci_earth', 'sci_6b', 'sci_6c']],
      ['中1', ['sci_spring', 'sci_sound', 'sci_density', 'sci_conc', 'sci_quake', 'sci_bunrui']]
    ],
    soc: [
      ['小3', ['soc_town', 'soc_seisan3', 'soc_anzen3', 'soc_utsuri3']],
      ['小4', ['soc_pref', 'soc_cap', 'soc_jigyo4', 'soc_saigai4', 'soc_dento4', 'soc_tokushoku4']],
      ['小5', ['soc_land', 'soc_food', 'soc_kogyo5', 'soc_ind', 'soc_joho5', 'soc_kankyo5']],
      ['小6', ['soc_politics', 'soc_era', 'soc_history', 'soc_world', 'soc_more']],
      ['中1', ['soc_time', 'soc_chusei']]
    ]
  };
  var IDX = {}, SEC = {};
  Object.keys(window.ORDER).forEach(function (s) { var n = 0; window.ORDER[s].forEach(function (sec) { sec[1].forEach(function (id) { IDX[id] = n++; SEC[id] = sec[0]; }); }); });
  window.ORDER_IDX = function (id) { return IDX[id] === undefined ? 9999 : IDX[id]; };
  window.ORDER_SEC = function (id) { return SEC[id] || ''; };
})();
