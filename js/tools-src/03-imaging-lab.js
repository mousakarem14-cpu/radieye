  /* Imaging Lab is a standalone controller over the existing image library and one 3D model. */
  var imagingLabModule = window.RadiEyeImagingLabModule.create({
    ORGAN_MESH: window.RadiEyeToolConfig.ORGAN_MESH,
    MOD_ORDER: window.RadiEyeToolConfig.MOD_ORDER,
    getData: function () { return DATA; },
    $: $, api: api, esc: esc, measureBar: measureBar, close: close, loadEx: loadEx
  });
  var openImagingLab = imagingLabModule.open, renderImagingLab = imagingLabModule.render;

  var images = imagingLabModule.images || (window.RadiEyeOrganHelpers && window.RadiEyeOrganHelpers.images) || function () { return (DATA && DATA.IMAGES) || []; };
  var organName = imagingLabModule.organName || (window.RadiEyeOrganHelpers && window.RadiEyeOrganHelpers.organName) || function (id) { return String(id || "").replace(/_/g, " "); };
