  /* Topics and Articles compatibility bridge. */
  var topicsArticlesModule = window.RadiEyeTopicsArticlesModule.create({
    $: $, api: api, esc: esc, measureBar: measureBar, close: close, loadEx: loadEx,
    getData: function () { return DATA; }, TOPIC_REGION: window.RadiEyeToolConfig.TOPIC_REGION
  });
  var openTopics = topicsArticlesModule.topics.open, renderTopics = topicsArticlesModule.topics.render;
  var openArticles = topicsArticlesModule.articles.open, renderArticles = topicsArticlesModule.articles.render;

  var topics = topicsArticlesModule.getTopics || (window.RadiEyeTopicsHelpers && window.RadiEyeTopicsHelpers.topics) || function () { return []; };
  var reviewBadge = topicsArticlesModule.reviewBadge || (window.RadiEyeTopicsHelpers && window.RadiEyeTopicsHelpers.reviewBadge) || function () { return ""; };
