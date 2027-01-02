  /* Modality ladders compatibility bridge. */
  var modalityLaddersModule = window.RadiEyeModalityLaddersModule.create({
    $: $, api: api, esc: esc, measureBar: measureBar, close: close
  });
  var openLadders = modalityLaddersModule.open, renderLadders = modalityLaddersModule.render;
