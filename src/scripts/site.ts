// The site's one client script. Every island guards on its own elements, so one bundle serves
// every page: one request instead of one per component, which keeps the critical path short.
import './header';
import './mosaic';
import './hero';
import './approach';
import './debonding';
import './high-throughput';
import './highlight';
import './publications';
import './news';
import './copy-email';
import './late-fonts';
import { watchPlay } from './motion';

// Thread diagrams (home threads, research pages) animate only while on screen.
document.querySelectorAll('.thread[data-play], .vis[data-play]').forEach(watchPlay);
