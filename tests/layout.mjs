import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "playwright-core";
import AxeBuilder from "@axe-core/playwright";

const baseURL=process.env.APP_URL || "http://127.0.0.1:3000";
const widths=[360,390,430,768,1024,1280,1440,1920];
const captures=process.env.LAYOUT_CAPTURES;
const proxy=process.env.PLAYWRIGHT_PROXY;
if(captures) await mkdir(captures,{recursive:true});

const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM_EXECUTABLE,
  ...(proxy?{proxy:{server:proxy}}:{}),
});
try {
  const context=await browser.newContext({baseURL});
  const page=await context.newPage();
  for(const width of widths){
    await page.setViewportSize({width,height:900});
    assert.equal((await page.goto("/")).status(),200);
    await page.evaluate(async()=>{
      await document.fonts.ready;
      for(const image of document.querySelectorAll("main img")) image.loading="eager";
      await Promise.all(Array.from(document.querySelectorAll("main img"),image=>image.decode()));
    });
    const layout=await page.evaluate(()=>{
      const box=selector=>document.querySelector(selector).getBoundingClientRect();
      const rowMap=new Map();
      for(const card of document.querySelectorAll(".mural-card")){
        const bounds=card.getBoundingClientRect();
        const image=card.querySelector(".mural-image").getBoundingClientRect();
        const credit=card.querySelector(".mural-credit").getBoundingClientRect();
        const text=card.querySelector(".mural-dedication");
        const style=getComputedStyle(text);
        const key=Math.round(bounds.top);
        const row=rowMap.get(key)||[];
        row.push([bounds.height,image.width/image.height,credit.top,style.fontFamily,style.webkitLineClamp]);
        rowMap.set(key,row);
      }
      const positions=selector=>Array.from(document.querySelectorAll(selector),el=>el.getBoundingClientRect().bottom);
      return {
        overflow:document.documentElement.scrollWidth>innerWidth,
        rows:[...rowMap.values()],
        hero:box(".hero").left,mural:box(".mural .shell").left,footer:box(".footer").left,
        shell:box(".hero").width,stage:box(".memorial-hero").width,viewport:innerWidth, planButtons:positions(".plan-action .button"),steps:positions(".step"),
      };
    });
    const count=width>=960?4:width>=768?3:2;
    assert.equal(layout.rows.length,Math.ceil(8/count));
    assert.equal(layout.overflow,false);
    assert.equal(layout.stage,layout.viewport);
    assert(layout.shell<=1280 && layout.hero===layout.mural && layout.mural===layout.footer);
    for(const [index,row] of layout.rows.entries()){
      assert.equal(row.length,Math.min(count,8-index*count));
      const [height,,credit]=row[0];
      for(const [h,ratio,y,font,clamp] of row){
        assert(Math.abs(h-height)<1 && Math.abs(y-credit)<1 && Math.abs(ratio-4/3)<.01);
        assert(font.includes("DM Sans") && clamp==="3");
      }
    }
    if(width>=768){
      assert(Math.max(...layout.planButtons)-Math.min(...layout.planButtons)<1);
      assert(Math.max(...layout.steps)-Math.min(...layout.steps)<1);
    }
    if(captures) await page.screenshot({path:resolve(captures,width+".png"),fullPage:true});
    console.log("PASS",width,"px",count,"columns, aligned rows, 4:3 photos and loaded images");
  }
  for(const width of [390,1440]){
    await page.setViewportSize({width,height:900});
    const audit=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
    assert.deepEqual(audit.violations.map(({id,nodes})=>({id,targets:nodes.map(n=>n.target)})),[]);
  }
  await page.setViewportSize({width:390,height:844});
  const menu=page.locator(".mobile-menu");
  await menu.locator("summary").click();
  await menu.getByRole("link",{name:"Obituarios"}).waitFor();
  await menu.locator("summary").press("Escape");
  assert.equal(await menu.getAttribute("open"),null);
  await page.locator(".faq summary").first().click();
  assert.notEqual(await page.locator(".faq details").first().getAttribute("open"),null);
  console.log("PASS accessible home at two widths, mobile navigation and FAQ");
}finally{await browser.close();}
