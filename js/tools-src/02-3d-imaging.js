/* 3D Imaging is now a separately scoped runtime module.
   This bridge preserves the existing RadiEyeTools registry contract. */
var openImaging = window.RadiEyeImagingModule.open;
var closeImaging = window.RadiEyeImagingModule.close;
var renderImaging = window.RadiEyeImagingModule.render;
