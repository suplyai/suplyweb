import "./_group.css";
import {ShipmentStory} from "./_ShipmentStory";
import {story} from "./_story";
export function Current(){return <section className="min-h-screen w-full bg-suply-off-white pt-[24px] lg:pt-[40px] pb-[96px] lg:pb-[160px] px-[32px] md:px-[48px] lg:px-[80px]"><div className="max-w-[1280px] mx-auto"><h2 className="mb-6 max-w-[900px] whitespace-pre-line">{story.headline}</h2><p className="text-suply-black/70 max-w-[640px] mb-12 lg:mb-16 text-[15px] lg:text-[17px]">{story.sub}</p><ShipmentStory /></div></section>}
