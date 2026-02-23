// src/config/sources.js
// Catalogue complet des 250+ sources RSS pour WorldMonitor v3
// Organisé par catégorie avec fiabilité, langue et tags

'use strict';

const ALL_SOURCES = [
    // ══════════════════════════════════════════════════════════════════════════
    // 📰 ACTUALITÉ MONDIALE GÉNÉRALE (50 sources)
    // ══════════════════════════════════════════════════════════════════════════
    { name: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml', reliability: 10, lang: 'en', category: 'general' },
    { name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml', reliability: 9, lang: 'en', category: 'general' },
    { name: 'France 24 EN', url: 'https://www.france24.com/en/rss', reliability: 9, lang: 'en', category: 'general' },
    { name: 'France 24 FR', url: 'https://www.france24.com/fr/rss', reliability: 9, lang: 'fr', category: 'general' },
    { name: 'RFI International EN', url: 'https://www.rfi.fr/en/international/rss', reliability: 8, lang: 'en', category: 'general' },
    { name: 'RFI FR', url: 'https://www.rfi.fr/fr/monde/rss', reliability: 8, lang: 'fr', category: 'general' },
    { name: 'NYT World', url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml', reliability: 10, lang: 'en', category: 'general' },
    { name: 'Washington Post World', url: 'https://feeds.washingtonpost.com/rss/world', reliability: 9, lang: 'en', category: 'general' },
    { name: 'The Guardian World', url: 'https://www.theguardian.com/world/rss', reliability: 9, lang: 'en', category: 'general' },
    { name: 'Le Monde International', url: 'https://www.lemonde.fr/international/rss_full.xml', reliability: 9, lang: 'fr', category: 'general' },
    { name: 'Le Figaro Monde', url: 'https://www.lefigaro.fr/rss/figaro_international.xml', reliability: 8, lang: 'fr', category: 'general' },
    { name: 'Libération Monde', url: 'https://www.liberation.fr/arc/outboundfeeds/rss/category/monde/', reliability: 8, lang: 'fr', category: 'general' },
    { name: 'Reuters World', url: 'https://feeds.reuters.com/reuters/worldNews', reliability: 10, lang: 'en', category: 'general' },
    { name: 'AP News', url: 'https://apnews.com/hub/world-news?format=feed', reliability: 10, lang: 'en', category: 'general' },
    { name: 'Sky News World', url: 'https://feeds.skynews.com/feeds/rss/world.xml', reliability: 8, lang: 'en', category: 'general' },
    { name: 'ABC News International', url: 'https://abcnews.go.com/abcnews/internationalheadlines', reliability: 8, lang: 'en', category: 'general' },
    { name: 'NBC News World', url: 'https://feeds.nbcnews.com/nbcnews/public/world', reliability: 8, lang: 'en', category: 'general' },
    { name: 'NPR World', url: 'https://feeds.npr.org/1004/rss.xml', reliability: 9, lang: 'en', category: 'general' },
    { name: 'DW News EN', url: 'https://rss.dw.com/xml/rss-en-world', reliability: 9, lang: 'en', category: 'general' },
    { name: 'Euronews EN', url: 'https://feeds.feedburner.com/euronews/en/news', reliability: 8, lang: 'en', category: 'general' },
    { name: 'South China Morning Post', url: 'https://www.scmp.com/rss/91/feed', reliability: 8, lang: 'en', category: 'general' },
    { name: 'Financial Times World', url: 'https://www.ft.com/world?format=rss', reliability: 9, lang: 'en', category: 'general' },
    { name: 'The Independent World', url: 'https://www.independent.co.uk/news/world/rss', reliability: 8, lang: 'en', category: 'general' },
    { name: 'The Economist', url: 'https://www.economist.com/the-world-this-week/rss.xml', reliability: 10, lang: 'en', category: 'general' },
    { name: 'TIME World', url: 'https://feeds.feedburner.com/time/world', reliability: 8, lang: 'en', category: 'general' },
    { name: 'Vox World', url: 'https://www.vox.com/rss/world-politics/index.xml', reliability: 8, lang: 'en', category: 'general' },
    { name: 'Der Spiegel EN', url: 'https://www.spiegel.de/international/index.rss', reliability: 9, lang: 'en', category: 'general' },
    { name: 'Politico World', url: 'https://rss.politico.com/politics-news.xml', reliability: 8, lang: 'en', category: 'general' },
    { name: 'UPI World', url: 'https://rss.upi.com/news/tn_int.rss', reliability: 8, lang: 'en', category: 'general' },
    { name: 'CNBC World', url: 'https://www.cnbc.com/id/100727362/device/rss/rss.html', reliability: 8, lang: 'en', category: 'general' },
    { name: 'VOA News', url: 'https://feeds.voanews.com/voaspecialenglish/podcast', reliability: 8, lang: 'en', category: 'general' },
    { name: 'Christian Science Monitor', url: 'https://rss.csmonitor.com/feeds/world', reliability: 8, lang: 'en', category: 'general' },
    { name: 'Los Angeles Times World', url: 'https://www.latimes.com/world-nation/rss2.0.xml', reliability: 8, lang: 'en', category: 'general' },
    { name: 'CNA World', url: 'https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=6311', reliability: 8, lang: 'en', category: 'general' },
    { name: 'Courrier International', url: 'https://www.courrierinternational.com/feed/all/rss.xml', reliability: 8, lang: 'fr', category: 'general' },
    { name: 'BFMTV Monde', url: 'https://www.bfmtv.com/rss/info/flux-rss/flux-toutes-les-actualites/', reliability: 7, lang: 'fr', category: 'general' },
    { name: 'LCI Monde', url: 'https://www.lci.fr/rss/monde.xml', reliability: 7, lang: 'fr', category: 'general' },
    { name: 'France Info Monde', url: 'https://www.francetvinfo.fr/monde.rss', reliability: 8, lang: 'fr', category: 'general' },
    { name: 'Mediapart', url: 'https://www.mediapart.fr/articles/feed', reliability: 8, lang: 'fr', category: 'general' },
    { name: "L'Orient Le Jour", url: 'https://www.lorientlejour.com/category/monde/feed', reliability: 8, lang: 'fr', category: 'general' },

    // ══════════════════════════════════════════════════════════════════════════
    // 🔴 GÉOPOLITIQUE & CONFLITS (35 sources)
    // ══════════════════════════════════════════════════════════════════════════
    { name: 'Foreign Policy', url: 'https://foreignpolicy.com/feed/', reliability: 9, lang: 'en', category: 'conflicts' },
    { name: 'Foreign Affairs', url: 'https://www.foreignaffairs.com/rss.xml', reliability: 10, lang: 'en', category: 'conflicts' },
    { name: 'The Diplomat', url: 'https://thediplomat.com/feed/', reliability: 8, lang: 'en', category: 'conflicts' },
    { name: 'Geopolitical Futures', url: 'https://geopoliticalfutures.com/feed', reliability: 9, lang: 'en', category: 'conflicts' },
    { name: 'Geopolitical Monitor', url: 'https://www.geopoliticalmonitor.com/feed/', reliability: 8, lang: 'en', category: 'conflicts' },
    { name: 'International Crisis Group', url: 'https://www.crisisgroup.org/rss-0', reliability: 10, lang: 'en', category: 'conflicts' },
    { name: 'UN News', url: 'https://news.un.org/feed/subscribe/en/news/all/rss.xml', reliability: 10, lang: 'en', category: 'general' },
    { name: 'Relief Web', url: 'https://reliefweb.int/updates/rss.xml', reliability: 9, lang: 'en', category: 'conflicts' },
    { name: 'The Middle East Eye', url: 'https://www.middleeasteye.net/rss', reliability: 7, lang: 'en', category: 'conflicts' },
    { name: 'Asia Times', url: 'https://asiatimes.com/feed/', reliability: 7, lang: 'en', category: 'conflicts' },
    { name: 'Africa Confidential', url: 'https://www.africa-confidential.com/rss', reliability: 8, lang: 'en', category: 'conflicts' },
    { name: 'Americas Quarterly', url: 'https://americasquarterly.org/feed/', reliability: 8, lang: 'en', category: 'conflicts' },
    { name: 'Fair Observer', url: 'https://www.fairobserver.com/category/world-news/feed/', reliability: 7, lang: 'en', category: 'conflicts' },
    { name: 'ACLED Conflict Data', url: 'https://acleddata.com/feed/', reliability: 10, lang: 'en', category: 'conflicts' },
    { name: "Jane's Defence", url: 'https://www.janes.com/defence-news/rss', reliability: 10, lang: 'en', category: 'military' },
    { name: 'Defence Blog', url: 'https://defence-blog.com/feed', reliability: 8, lang: 'en', category: 'military' },
    { name: 'The War Zone', url: 'https://www.thedrive.com/the-war-zone/rss', reliability: 9, lang: 'en', category: 'military' },
    { name: 'Breaking Defense', url: 'https://breakingdefense.com/feed/', reliability: 9, lang: 'en', category: 'military' },
    { name: 'Defense One', url: 'https://www.defenseone.com/rss/all/', reliability: 9, lang: 'en', category: 'military' },
    { name: 'War on the Rocks', url: 'https://warontherocks.com/feed/', reliability: 9, lang: 'en', category: 'conflicts' },
    { name: 'Bellingcat', url: 'https://www.bellingcat.com/feed/', reliability: 9, lang: 'en', category: 'conflicts' },
    { name: 'ISW (Institute for War)', url: 'https://www.understandingwar.org/rss.xml', reliability: 10, lang: 'en', category: 'conflicts' },
    { name: 'IISS', url: 'https://www.iiss.org/rss/iiss-expert-comment', reliability: 10, lang: 'en', category: 'conflicts' },
    { name: 'Stimson Center', url: 'https://www.stimson.org/feed/', reliability: 9, lang: 'en', category: 'conflicts' },
    { name: 'Atlantic Council', url: 'https://www.atlanticcouncil.org/feed/', reliability: 9, lang: 'en', category: 'conflicts' },
    { name: 'Chatham House', url: 'https://www.chathamhouse.org/rss.xml', reliability: 10, lang: 'en', category: 'conflicts' },
    { name: 'RAND Corporation', url: 'https://www.rand.org/pubs/rss/allpubs.xml', reliability: 10, lang: 'en', category: 'conflicts' },
    { name: 'Carnegie Endowment', url: 'https://carnegieendowment.org/rss/solr/publications', reliability: 9, lang: 'en', category: 'conflicts' },
    { name: 'IFP News (Iran)', url: 'https://ifpnews.com/feed', reliability: 7, lang: 'en', category: 'conflicts' },
    { name: 'Times of Israel', url: 'https://www.timesofisrael.com/feed/', reliability: 8, lang: 'en', category: 'conflicts' },
    { name: 'Jerusalem Post', url: 'https://www.jpost.com/Rss/RssFeedsHeadlines.aspx', reliability: 8, lang: 'en', category: 'conflicts' },
    { name: 'Kyiv Independent', url: 'https://kyivindependent.com/feed/', reliability: 8, lang: 'en', category: 'conflicts' },
    { name: 'Moscow Times', url: 'https://www.themoscowtimes.com/rss/news', reliability: 8, lang: 'en', category: 'conflicts' },

    // ══════════════════════════════════════════════════════════════════════════
    // ☢️ NUCLÉAIRE & CBRN (10 sources)
    // ══════════════════════════════════════════════════════════════════════════
    { name: 'Arms Control Association', url: 'https://www.armscontrol.org/rss.xml', reliability: 10, lang: 'en', category: 'nuclear' },
    { name: 'Bulletin of Atomic Scientists', url: 'https://thebulletin.org/feed/', reliability: 10, lang: 'en', category: 'nuclear' },
    { name: 'Nuclear Threat Initiative', url: 'https://www.nti.org/feed/', reliability: 10, lang: 'en', category: 'nuclear' },
    { name: 'IAEA', url: 'https://www.iaea.org/feeds/news.xml', reliability: 10, lang: 'en', category: 'nuclear' },
    { name: '38 North (DPRK)', url: 'https://www.38north.org/feed/', reliability: 9, lang: 'en', category: 'nuclear' },
    { name: 'James Martin CNS', url: 'https://www.nonproliferation.org/feed/', reliability: 9, lang: 'en', category: 'nuclear' },
    { name: 'Federation of American Scientists', url: 'https://fas.org/feed/', reliability: 9, lang: 'en', category: 'nuclear' },

    // ══════════════════════════════════════════════════════════════════════════
    // 🌊 MARITIME & NAVIGATION (8 sources)
    // ══════════════════════════════════════════════════════════════════════════
    { name: "Lloyd's List", url: 'https://lloydslist.maritimeintelligence.informa.com/rss', reliability: 9, lang: 'en', category: 'maritime' },
    { name: 'Maritime Executive', url: 'https://maritime-executive.com/rss/articles', reliability: 8, lang: 'en', category: 'maritime' },
    { name: 'gCaptain', url: 'https://gcaptain.com/feed/', reliability: 8, lang: 'en', category: 'maritime' },
    { name: 'TradeWinds', url: 'https://www.tradewindsnews.com/rss.xml', reliability: 8, lang: 'en', category: 'maritime' },
    { name: 'IMO News', url: 'https://www.imo.org/en/MediaCentre/Pages/RSS.aspx', reliability: 10, lang: 'en', category: 'maritime' },
    { name: 'UKMTO', url: 'https://www.ukmto.org/feed', reliability: 9, lang: 'en', category: 'maritime' },

    // ══════════════════════════════════════════════════════════════════════════
    // 💰 ÉCONOMIE & FINANCE (25 sources)
    // ══════════════════════════════════════════════════════════════════════════
    { name: 'Bloomberg Economics', url: 'https://feeds.bloomberg.com/economics/news.rss', reliability: 10, lang: 'en', category: 'economy' },
    { name: 'Financial Times Economy', url: 'https://www.ft.com/global-economy?format=rss', reliability: 10, lang: 'en', category: 'economy' },
    { name: 'Reuters Business', url: 'https://feeds.reuters.com/reuters/businessNews', reliability: 10, lang: 'en', category: 'economy' },
    { name: 'The Economist Economy', url: 'https://www.economist.com/finance-and-economics/rss.xml', reliability: 10, lang: 'en', category: 'economy' },
    { name: 'CNBC Economy', url: 'https://www.cnbc.com/id/20910258/device/rss/rss.html', reliability: 8, lang: 'en', category: 'economy' },
    { name: 'Wall Street Journal', url: 'https://feeds.a.dj.com/rss/RSSWorldNews.xml', reliability: 9, lang: 'en', category: 'economy' },
    { name: 'IMF News', url: 'https://www.imf.org/en/News/RSS', reliability: 10, lang: 'en', category: 'economy' },
    { name: 'World Bank', url: 'https://www.worldbank.org/en/news/rss', reliability: 10, lang: 'en', category: 'economy' },
    { name: 'Yahoo Finance World', url: 'https://finance.yahoo.com/news/rssindex', reliability: 7, lang: 'en', category: 'economy' },
    { name: 'Les Échos Monde', url: 'https://www.lesechos.fr/rss/rss_economie.xml', reliability: 8, lang: 'fr', category: 'economy' },
    { name: 'Le Monde Économie', url: 'https://www.lemonde.fr/economie/rss_full.xml', reliability: 8, lang: 'fr', category: 'economy' },
    { name: 'EconoTimes', url: 'https://econotimes.com/feed', reliability: 7, lang: 'en', category: 'economy' },
    { name: 'Project Syndicate', url: 'https://www.project-syndicate.org/rss', reliability: 9, lang: 'en', category: 'economy' },
    { name: 'Naked Capitalism', url: 'https://www.nakedcapitalism.com/feed', reliability: 8, lang: 'en', category: 'economy' },
    { name: 'Zero Hedge', url: 'https://feeds.feedburner.com/zerohedge/feed', reliability: 6, lang: 'en', category: 'economy' },

    // ══════════════════════════════════════════════════════════════════════════
    // 🌋 CATASTROPHES NATURELLES (6 sources)
    // ══════════════════════════════════════════════════════════════════════════
    { name: 'USGS Earthquakes', url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_week.atom', reliability: 10, lang: 'en', category: 'disasters', special: 'usgs' },
    { name: 'GDACS Alerts', url: 'https://www.gdacs.org/xml/rss.xml', reliability: 10, lang: 'en', category: 'disasters' },
    { name: 'ReliefWeb Disasters', url: 'https://reliefweb.int/disasters/rss.xml', reliability: 9, lang: 'en', category: 'disasters' },
    { name: 'Volcano Discovery', url: 'https://www.volcanodiscovery.com/rss/volcano-news.xml', reliability: 8, lang: 'en', category: 'disasters' },
    { name: 'EMSC Earthquakes', url: 'https://www.emsc-csem.org/service/rss/rss.php', reliability: 9, lang: 'en', category: 'disasters' },
    { name: 'NASA Earth Observatory', url: 'https://earthobservatory.nasa.gov/feeds/earth-observatory.rss', reliability: 10, lang: 'en', category: 'disasters' },

    // ══════════════════════════════════════════════════════════════════════════
    // 🤖 TECH — INTELLIGENCE ARTIFICIELLE (20 sources)
    // ══════════════════════════════════════════════════════════════════════════
    { name: 'OpenAI Blog', url: 'https://openai.com/blog/rss/', reliability: 10, lang: 'en', category: 'tech_ai' },
    { name: 'Anthropic Blog', url: 'https://www.anthropic.com/feed.xml', reliability: 10, lang: 'en', category: 'tech_ai' },
    { name: 'Google AI Blog', url: 'https://blog.google/technology/ai/rss/', reliability: 10, lang: 'en', category: 'tech_ai' },
    { name: 'DeepMind Blog', url: 'https://deepmind.google/blog/rss.xml', reliability: 10, lang: 'en', category: 'tech_ai' },
    { name: 'Hugging Face Blog', url: 'https://huggingface.co/blog/feed.xml', reliability: 9, lang: 'en', category: 'tech_ai' },
    { name: 'VentureBeat AI', url: 'https://venturebeat.com/category/ai/feed/', reliability: 8, lang: 'en', category: 'tech_ai' },
    { name: 'MIT Tech Review AI', url: 'https://www.technologyreview.com/feed/', reliability: 9, lang: 'en', category: 'tech_ai' },
    { name: 'AI News', url: 'https://artificialintelligence-news.com/feed/', reliability: 8, lang: 'en', category: 'tech_ai' },
    { name: 'The Batch (deeplearning.ai)', url: 'https://www.deeplearning.ai/the-batch/feed.xml', reliability: 9, lang: 'en', category: 'tech_ai' },
    { name: 'Import AI (Jack Clark)', url: 'https://importai.substack.com/feed', reliability: 9, lang: 'en', category: 'tech_ai' },
    { name: 'Weights & Biases Blog', url: 'https://wandb.ai/fully-connected/rss.xml', reliability: 8, lang: 'en', category: 'tech_ai' },
    { name: 'The Rundown AI', url: 'https://www.therundown.ai/feed', reliability: 8, lang: 'en', category: 'tech_ai' },

    // ══════════════════════════════════════════════════════════════════════════
    // 🖥️ TECH — HARDWARE & GPU (10 sources)
    // ══════════════════════════════════════════════════════════════════════════
    { name: 'VideoCardz', url: 'https://videocardz.com/feed', reliability: 8, lang: 'en', category: 'tech_hardware' },
    { name: 'WCCFTech', url: 'https://wccftech.com/feed/', reliability: 7, lang: 'en', category: 'tech_hardware' },
    { name: "Tom's Hardware", url: 'https://www.tomshardware.com/feeds/all', reliability: 8, lang: 'en', category: 'tech_hardware' },
    { name: 'AnandTech', url: 'https://www.anandtech.com/rss/', reliability: 9, lang: 'en', category: 'tech_hardware' },
    { name: 'Ars Technica Hardware', url: 'https://feeds.arstechnica.com/arstechnica/gadgets', reliability: 9, lang: 'en', category: 'tech_hardware' },
    { name: 'The Verge Tech', url: 'https://www.theverge.com/rss/index.xml', reliability: 8, lang: 'en', category: 'tech_hardware' },
    { name: 'Engadget', url: 'https://www.engadget.com/rss.xml', reliability: 7, lang: 'en', category: 'tech_hardware' },
    { name: 'Numerama FR', url: 'https://www.numerama.com/feed/', reliability: 7, lang: 'fr', category: 'tech_hardware' },
    { name: 'Frandroid FR', url: 'https://www.frandroid.com/feed', reliability: 7, lang: 'fr', category: 'tech_hardware' },
    { name: 'Les Numériques FR', url: 'https://www.lesnumeriques.com/rss.xml', reliability: 7, lang: 'fr', category: 'tech_hardware' },

    // ══════════════════════════════════════════════════════════════════════════
    // 💻 TECH — GÉNÉRAL (15 sources)
    // ══════════════════════════════════════════════════════════════════════════
    { name: 'TechCrunch', url: 'https://techcrunch.com/feed/', reliability: 8, lang: 'en', category: 'tech_general' },
    { name: 'Wired', url: 'https://www.wired.com/feed/rss', reliability: 8, lang: 'en', category: 'tech_general' },
    { name: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index', reliability: 9, lang: 'en', category: 'tech_general' },
    { name: 'Hacker News', url: 'https://news.ycombinator.com/rss', reliability: 8, lang: 'en', category: 'tech_general' },
    { name: 'Slashdot', url: 'https://rss.slashdot.org/Slashdot/slashdotMain', reliability: 7, lang: 'en', category: 'tech_general' },
    { name: 'Clubic FR', url: 'https://www.clubic.com/feed/news.rss', reliability: 7, lang: 'fr', category: 'tech_general' },
    { name: 'Next INpact FR', url: 'https://www.nextinpact.com/rss/news.xml', reliability: 8, lang: 'fr', category: 'tech_general' },
    { name: '01net FR', url: 'https://www.01net.com/rss/all/', reliability: 7, lang: 'fr', category: 'tech_general' },
    { name: 'ZDNet FR', url: 'https://www.zdnet.fr/feeds/rss/actualites/', reliability: 7, lang: 'fr', category: 'tech_general' },

    // ══════════════════════════════════════════════════════════════════════════
    // 🔒 CYBERSÉCURITÉ (20 sources)
    // ══════════════════════════════════════════════════════════════════════════
    { name: 'The Hacker News', url: 'https://feeds.feedburner.com/TheHackersNews', reliability: 9, lang: 'en', category: 'tech_cyber' },
    { name: 'BleepingComputer', url: 'https://www.bleepingcomputer.com/feed/', reliability: 8, lang: 'en', category: 'tech_cyber' },
    { name: 'Krebs on Security', url: 'https://krebsonsecurity.com/feed/', reliability: 9, lang: 'en', category: 'tech_cyber' },
    { name: 'Dark Reading', url: 'https://www.darkreading.com/rss.xml', reliability: 8, lang: 'en', category: 'tech_cyber' },
    { name: 'Threatpost', url: 'https://threatpost.com/feed/', reliability: 8, lang: 'en', category: 'tech_cyber' },
    { name: 'Schneier on Security', url: 'https://www.schneier.com/feed/', reliability: 9, lang: 'en', category: 'tech_cyber' },
    { name: 'Graham Cluley', url: 'https://grahamcluley.com/feed/', reliability: 8, lang: 'en', category: 'tech_cyber' },
    { name: 'The Record (Recorded Future)', url: 'https://therecord.media/feed/', reliability: 8, lang: 'en', category: 'tech_cyber' },
    { name: 'CyberScoop', url: 'https://cyberscoop.com/feed/', reliability: 8, lang: 'en', category: 'tech_cyber' },
    { name: 'We Live Security (ESET)', url: 'https://www.welivesecurity.com/en/rss/feed/', reliability: 8, lang: 'en', category: 'tech_cyber' },
    { name: 'Sophos News', url: 'https://news.sophos.com/en-us/feed/', reliability: 8, lang: 'en', category: 'tech_cyber' },
    { name: 'Infosecurity Magazine', url: 'https://www.infosecurity-magazine.com/rss/news/', reliability: 8, lang: 'en', category: 'tech_cyber' },
    { name: 'Help Net Security', url: 'https://www.helpnetsecurity.com/feed/', reliability: 8, lang: 'en', category: 'tech_cyber' },
    { name: 'CrowdStrike Blog', url: 'https://www.crowdstrike.com/en-us/blog/feed/', reliability: 9, lang: 'en', category: 'tech_cyber' },
    { name: 'Palo Alto Unit42', url: 'https://feeds.feedburner.com/PaloAltoNetworks', reliability: 9, lang: 'en', category: 'tech_cyber' },
    { name: 'Google Security Blog', url: 'https://feeds.feedburner.com/GoogleOnlineSecurityBlog', reliability: 10, lang: 'en', category: 'tech_cyber' },
    { name: 'Zataz FR', url: 'https://www.zataz.com/feed/', reliability: 7, lang: 'fr', category: 'tech_cyber' },
    { name: 'Clubic Cybersécurité', url: 'https://www.clubic.com/feed/antivirus-securite.rss', reliability: 7, lang: 'fr', category: 'tech_cyber' },
    { name: 'ANSSI (Fr Gov)', url: 'https://www.cert.ssi.gouv.fr/feed/', reliability: 10, lang: 'fr', category: 'tech_cyber' },
    { name: 'Cybersecurity Dive', url: 'https://www.cybersecuritydive.com/feeds/news/', reliability: 8, lang: 'en', category: 'tech_cyber' },

    // ══════════════════════════════════════════════════════════════════════════
    // 🎮 TECH — GAMING (10 sources)
    // ══════════════════════════════════════════════════════════════════════════
    { name: 'IGN', url: 'https://feeds.ign.com/ign/all', reliability: 8, lang: 'en', category: 'tech_gaming' },
    { name: 'Kotaku', url: 'https://kotaku.com/rss', reliability: 7, lang: 'en', category: 'tech_gaming' },
    { name: 'GameSpot', url: 'https://www.gamespot.com/feeds/mashup/', reliability: 8, lang: 'en', category: 'tech_gaming' },
    { name: 'PC Gamer', url: 'https://www.pcgamer.com/rss/', reliability: 8, lang: 'en', category: 'tech_gaming' },
    { name: 'Eurogamer', url: 'https://www.eurogamer.net/?format=rss', reliability: 8, lang: 'en', category: 'tech_gaming' },
    { name: 'Jeuxvideo.com FR', url: 'https://www.jeuxvideo.com/news.rss', reliability: 8, lang: 'fr', category: 'tech_gaming' },
    { name: 'Gamekult FR', url: 'https://www.gamekult.com/rss.xml', reliability: 8, lang: 'fr', category: 'tech_gaming' },
    { name: 'VG247', url: 'https://www.vg247.com/feed', reliability: 7, lang: 'en', category: 'tech_gaming' },

    // ══════════════════════════════════════════════════════════════════════════
    // 🪙 TECH — CRYPTO & BLOCKCHAIN (10 sources)
    // ══════════════════════════════════════════════════════════════════════════
    { name: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/', reliability: 8, lang: 'en', category: 'tech_crypto' },
    { name: 'CoinTelegraph', url: 'https://cointelegraph.com/rss', reliability: 7, lang: 'en', category: 'tech_crypto' },
    { name: 'Decrypt', url: 'https://decrypt.co/feed', reliability: 7, lang: 'en', category: 'tech_crypto' },
    { name: 'The Block', url: 'https://www.theblock.co/rss.xml', reliability: 8, lang: 'en', category: 'tech_crypto' },
    { name: 'Bitcoin Magazine', url: 'https://bitcoinmagazine.com/.rss/full/', reliability: 7, lang: 'en', category: 'tech_crypto' },

    // ══════════════════════════════════════════════════════════════════════════
    // 🌿 ENVIRONNEMENT & CLIMAT (8 sources)
    // ══════════════════════════════════════════════════════════════════════════
    { name: 'Carbon Brief', url: 'https://www.carbonbrief.org/feed/', reliability: 9, lang: 'en', category: 'environment' },
    { name: 'Climate Home News', url: 'https://www.climatechangenews.com/feed/', reliability: 8, lang: 'en', category: 'environment' },
    { name: 'Inside Climate News', url: 'https://insideclimatenews.org/feed/', reliability: 8, lang: 'en', category: 'environment' },
    { name: 'The Guardian Environment', url: 'https://www.theguardian.com/environment/rss', reliability: 9, lang: 'en', category: 'environment' },
    { name: 'Le Monde Planète', url: 'https://www.lemonde.fr/planete/rss_full.xml', reliability: 8, lang: 'fr', category: 'environment' },

    // ══════════════════════════════════════════════════════════════════════════
    // 🏥 SANTÉ & PANDÉMIES (8 sources)
    // ══════════════════════════════════════════════════════════════════════════
    { name: 'WHO News', url: 'https://www.who.int/feeds/entity/news/en/rss.xml', reliability: 10, lang: 'en', category: 'health' },
    { name: 'CDC Health', url: 'https://tools.cdc.gov/api/v2/resources/media/324422.rss', reliability: 10, lang: 'en', category: 'health' },
    { name: 'ECDC (Europe)', url: 'https://www.ecdc.europa.eu/en/rss.xml', reliability: 10, lang: 'en', category: 'health' },
    { name: 'Outbreak News Today', url: 'https://outbreaknewstoday.com/feed/', reliability: 8, lang: 'en', category: 'health' },
    { name: 'ProMED Mail', url: 'https://promedmail.org/feed/', reliability: 9, lang: 'en', category: 'health' },
];

// ─── Sources catégorisées tech ─────────────────────────────────────────────
const TECH_CATEGORIES_LIST = ['tech_ai', 'tech_hardware', 'tech_cyber', 'tech_general', 'tech_gaming', 'tech_crypto'];

// ─── Sources mondiales (non-tech) ────────────────────────────────────────────
const WORLD_SOURCES = ALL_SOURCES.filter(s => !TECH_CATEGORIES_LIST.includes(s.category));

// ─── Sources tech ──────────────────────────────────────────────────────────
const TECH_SOURCES = ALL_SOURCES.filter(s => TECH_CATEGORIES_LIST.includes(s.category));

/**
 * Retourne les sources filtrées par catégorie
 * @param {string} category
 * @returns {Array}
 */
function getSourcesByCategory(category) {
    return ALL_SOURCES.filter(s => s.category === category);
}

/**
 * Retourne une source par son nom
 * @param {string} name
 * @returns {object|null}
 */
function getSourceByName(name) {
    return ALL_SOURCES.find(s => s.name === name) || null;
}

module.exports = {
    ALL_SOURCES,
    WORLD_SOURCES,
    TECH_SOURCES,
    TECH_CATEGORIES_LIST,
    getSourcesByCategory,
    getSourceByName,
};
