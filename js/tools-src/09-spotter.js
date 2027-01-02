  /* Spotter runtime lives in an isolated module; this bridge preserves registry names. */
  var spotterModule = window.RadiEyeSpotterModule.create({
    $: $, esc: esc, measureBar: measureBar, close: close
  });
  var openSpotter = spotterModule.open;
  var closeSpotter = spotterModule.close;
  var renderSpotter = spotterModule.render;
