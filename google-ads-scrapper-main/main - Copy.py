import time
import os
import base64
import requests
from datetime import datetime
from bs4 import BeautifulSoup
import undetected_chromedriver as uc
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException
from fastapi import FastAPI, Body
from typing import List, Optional
import uvicorn
from sqlalchemy import create_engine, text
import json
from urllib.parse import urlparse, parse_qs, urlunparse, unquote, urlencode

# ================= DATABASE CONFIG ===================
DB_URL = "mysql+mysqlconnector://root:@127.0.0.1:3306/scraping_crawler"
engine = create_engine(DB_URL, echo=False, future=True)

# ================== SCREENSHOT SAVE PATH ==================
SCREENSHOT_DIR = r"C:\xampp\htdocs\ScrapingCrawler\public\screenshots"
os.makedirs(SCREENSHOT_DIR, exist_ok=True)


def take_screenshot(browser, keyword, page):
    filename = f"{keyword.replace(' ', '_')}_page{page}_{int(time.time())}.png"
    filepath = os.path.join(SCREENSHOT_DIR, filename)

    try:
        screenshot = browser.execute_cdp_cmd(
            "Page.captureScreenshot",
            {"format": "png", "captureBeyondViewport": True}
        )
        with open(filepath, "wb") as f:
            f.write(base64.b64decode(screenshot["data"]))
        print(f"📸 Screenshot saved: {filepath}")
    except Exception as e:
        print("❌ Screenshot failed:", e)

    return f"/screenshots/{filename}"

# ================= GOOGLE DOMAIN MAP ===================
GOOGLE_DOMAINS = {
    "AD": "google.ad",
    "AE": "google.ae",
    "AF": "google.com.af",
    "AG": "google.com.ag",
    "AL": "google.al",
    "AM": "google.am",
    "AO": "google.co.ao",
    "AR": "google.com.ar",
    "AS": "google.as",
    "AT": "google.at",
    "AU": "google.com.au",
    "AZ": "google.az",
    "BA": "google.ba",
    "BD": "google.com.bd",
    "BE": "google.be",
    "BF": "google.bf",
    "BG": "google.bg",
    "BH": "google.com.bh",
    "BI": "google.bi",
    "BJ": "google.bj",
    "BN": "google.com.bn",
    "BO": "google.com.bo",
    "BR": "google.com.br",
    "BS": "google.bs",
    "BT": "google.bt",
    "BW": "google.co.bw",
    "BY": "google.by",
    "BZ": "google.com.bz",
    "CA": "google.ca",
    "CD": "google.cd",
    "CF": "google.cf",
    "CG": "google.cg",
    "CH": "google.ch",
    "CI": "google.ci",
    "CK": "google.co.ck",
    "CL": "google.cl",
    "CM": "google.cm",
    "CN": "google.cn",
    "CO": "google.com.co",
    "CR": "google.co.cr",
    "CU": "google.com.cu",
    "CV": "google.cv",
    "CY": "google.com.cy",
    "CZ": "google.cz",
    "DE": "google.de",
    "DJ": "google.dj",
    "DK": "google.dk",
    "DM": "google.dm",
    "DO": "google.com.do",
    "DZ": "google.dz",
    "EC": "google.com.ec",
    "EE": "google.ee",
    "EG": "google.com.eg",
    "ES": "google.es",
    "ET": "google.com.et",
    "FI": "google.fi",
    "FJ": "google.com.fj",
    "FM": "google.fm",
    "FR": "google.fr",
    "GA": "google.ga",
    "GE": "google.ge",
    "GG": "google.gg",
    "GH": "google.com.gh",
    "GI": "google.com.gi",
    "GL": "google.gl",
    "GM": "google.gm",
    "GR": "google.gr",
    "GT": "google.com.gt",
    "GY": "google.gy",
    "HK": "google.com.hk",
    "HN": "google.hn",
    "HR": "google.hr",
    "HT": "google.ht",
    "HU": "google.hu",
    "ID": "google.co.id",
    "IE": "google.ie",
    "IL": "google.co.il",
    "IM": "google.im",
    "IN": "google.co.in",
    "IQ": "google.iq",
    "IS": "google.is",
    "IT": "google.it",
    "JE": "google.je",
    "JM": "google.com.jm",
    "JO": "google.jo",
    "JP": "google.co.jp",
    "KE": "google.co.ke",
    "KH": "google.com.kh",
    "KI": "google.ki",
    "KG": "google.kg",
    "KR": "google.co.kr",
    "KW": "google.com.kw",
    "KZ": "google.kz",
    "LA": "google.la",
    "LB": "google.com.lb",
    "LI": "google.li",
    "LK": "google.lk",
    "LS": "google.co.ls",
    "LT": "google.lt",
    "LU": "google.lu",
    "LV": "google.lv",
    "LY": "google.com.ly",
    "MA": "google.co.ma",
    "MD": "google.md",
    "ME": "google.me",
    "MG": "google.mg",
    "MK": "google.mk",
    "ML": "google.ml",
    "MM": "google.com.mm",
    "MN": "google.mn",
    "MT": "google.com.mt",
    "MU": "google.mu",
    "MV": "google.mv",
    "MW": "google.mw",
    "MX": "google.com.mx",
    "MY": "google.com.my",
    "MZ": "google.co.mz",
    "NA": "google.com.na",
    "NG": "google.com.ng",
    "NI": "google.com.ni",
    "NE": "google.ne",
    "NL": "google.nl",
    "NO": "google.no",
    "NP": "google.com.np",
    "NR": "google.nr",
    "NU": "google.nu",
    "NZ": "google.co.nz",
    "OM": "google.com.om",
    "PA": "google.com.pa",
    "PE": "google.com.pe",
    "PG": "google.com.pg",
    "PH": "google.com.ph",
    "PK": "google.com.pk",
    "PL": "google.pl",
    "PN": "google.pn",
    "PR": "google.com.pr",
    "PS": "google.ps",
    "PT": "google.pt",
    "PY": "google.com.py",
    "QA": "google.com.qa",
    "RO": "google.ro",
    "RU": "google.ru",
    "RW": "google.rw",
    "SA": "google.com.sa",
    "SB": "google.com.sb",
    "SC": "google.sc",
    "SE": "google.se",
    "SG": "google.com.sg",
    "SH": "google.sh",
    "SI": "google.si",
    "SK": "google.sk",
    "SL": "google.com.sl",
    "SN": "google.sn",
    "SO": "google.so",
    "SM": "google.sm",
    "SR": "google.sr",
    "ST": "google.st",
    "SV": "google.com.sv",
    "TD": "google.td",
    "TG": "google.tg",
    "TH": "google.co.th",
    "TJ": "google.com.tj",
    "TL": "google.tl",
    "TM": "google.tm",
    "TN": "google.tn",
    "TO": "google.to",
    "TR": "google.com.tr",
    "TT": "google.tt",
    "TW": "google.com.tw",
    "TZ": "google.co.tz",
    "UA": "google.com.ua",
    "UG": "google.co.ug",
    "UK": "google.co.uk",
    "US": "google.com",
    "UY": "google.com.uy",
    "UZ": "google.co.uz",
    "VC": "google.com.vc",
    "VE": "google.co.ve",
    "VI": "google.co.vi",
    "VN": "google.com.vn",
    "VU": "google.vu",
    "WS": "google.ws",
    "RS": "google.rs",
    "ZA": "google.co.za",
    "ZM": "google.co.zm",
    "ZW": "google.co.zw",
    "CAT": "google.cat",  # Catalonia (not ISO, but Google supports it)
    "COM": "google.com",  # fallback / global
}

# ================= GOOGLE SHEETS CONFIG ===================
import gspread
from google.oauth2.service_account import Credentials

ENABLE_SPREADSHEET = False
SERVICE_ACCOUNT_FILE = "client_secret.json"
SCOPES = [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/drive"
]

if ENABLE_SPREADSHEET:
    creds = Credentials.from_service_account_file(SERVICE_ACCOUNT_FILE, scopes=SCOPES)
    client = gspread.authorize(creds)
    spreadsheet = client.open("Ads Scraping Results")
    sheet = spreadsheet.worksheet("Result Sheet")

MAX_CELL_LENGTH = 49000


def safe_cell(value):
    if not value:
        return "-"
    value = str(value).strip().replace("\n", " ")
    return value[:MAX_CELL_LENGTH] + "…" if len(value) > MAX_CELL_LENGTH else value


def encode_uule(location_name):
    location_name = location_name.strip()
    prefix = "w+CAIQICI"
    b64_location = base64.urlsafe_b64encode(location_name.encode("utf-8")).decode("utf-8").replace("=", "")
    return prefix + b64_location


def fetch_ad_data(url):
    try:
        res = requests.get(url, timeout=10)
        soup = BeautifulSoup(res.text, 'html.parser')
        facebook = soup.find(href=lambda x: x and "facebook" in x)
        instagram = soup.find(href=lambda x: x and "instagram" in x)
        email = soup.find(href=lambda x: x and "mailto:" in x)
        return (
            facebook['href'] if facebook else "-",
            instagram['href'] if instagram else "-",
            email.text.strip() if email else "-",
            "-"
        )
    except:
        return "-", "-", "-", "Error accessing site"


# ================= URL NORMALIZATION ===================
def _extract_final_from_google_redirect(url: str) -> str:
    try:
        parsed = urlparse(url)
        if "google." in parsed.netloc and parsed.path in ("/aclk", "/url"):
            qs = parse_qs(parsed.query)
            for key in ("adurl", "url", "q"):
                if key in qs and qs[key]:
                    return unquote(qs[key][0])
    except:
        pass
    return url


def normalize_url(url: str) -> str:
    if not url or url == "-":
        return url
    try:
        url = _extract_final_from_google_redirect(url)
        parsed = urlparse(url)
        query = parse_qs(parsed.query)

        drop = {"ved", "gclid", "gbraid", "wbraid", "utm_source", "utm_medium",
                "utm_campaign", "utm_term", "utm_content", "utm_id", "yclid",
                "fbclid", "mc_eid"}
        clean_q = {k: v for k, v in query.items() if k not in drop}

        new_query = urlencode({k: v[0] for k, v in sorted(clean_q.items())})
        clean = parsed._replace(query=new_query)
        return urlunparse(clean)
    except:
        return url


def normalized_domain(url: str) -> str:
    try:
        netloc = urlparse(url).netloc.lower()
        return netloc[4:] if netloc.startswith("www.") else netloc
    except:
        return ""


# ================= FASTAPI ===================
app = FastAPI()


@app.post("/run-scraper")
def run_scraper(
    scraping_request_id: int = Body(...),
    keywords: List[str] = Body(...),
    location: str = Body(...),
    country_code: str = Body("US"),
    country_name: str = Body("United States"),
    language: str = Body("en"),
    max_pages: int = Body(1),
    latitude: Optional[float] = Body(None),
    longitude: Optional[float] = Body(None)
):
    print(f"✅ Received scraping request {scraping_request_id}, keywords: {keywords}")

    # 🔹 Mark as processing
    try:
        with engine.begin() as conn:
            conn.execute(text("""
                UPDATE scraping_requests 
                SET status = 'processing', updated_at = NOW() 
                WHERE id = :id
            """), {"id": scraping_request_id})
    except Exception as e:
        print("❌ Failed to update request to processing:", e)

    try:
        google_domain = GOOGLE_DOMAINS.get(country_code, "google.com")
        chrome_options = uc.ChromeOptions()
        chrome_options.add_argument("--disable-blink-features=AutomationControlled")
        chrome_options.add_argument("--ignore-certificate-errors")
        chrome_options.add_argument("--disable-gpu")
        chrome_options.add_argument("--disable-dev-shm-usage")
        chrome_options.add_argument("--no-sandbox")
        browser = uc.Chrome(options=chrome_options)

        structured_ads = {}

        for kw in keywords:
            structured_ads[kw] = {}
            seen_keys = set()
            global_ad_rank = 0

            # build queries
            queries = []
            base_q = f"{kw} in {location}"
            queries.append(base_q)

            for q in queries:
                for page in range(1, max_pages + 1):
                    start = (page - 1) * 10

                    # ✅ If lat/lon provided, skip uule
                    if latitude is not None and longitude is not None:
                        search_url = f"https://{google_domain}/search?q={q}&gl={country_code}&hl={language}&start={start}&near={latitude},{longitude}"
                    else:
                        uule = encode_uule(location)
                        search_url = f"https://{google_domain}/search?q={q}&uule={uule}&gl={country_code}&hl={language}&start={start}"

                    print(f"🔎 Page {page}: {search_url}")
                    browser.get(search_url)
                    time.sleep(2)

                    try:
                        WebDriverWait(browser, 15).until(EC.presence_of_element_located((By.NAME, "q")))
                    except TimeoutException:
                        print("⚠️ Search box not found. Captcha?")
                        continue

                    screenshot_path = take_screenshot(browser, kw, page)

                    # 🔹 Find ads
                    try:
                        WebDriverWait(browser, 10).until(
                            EC.presence_of_all_elements_located((By.XPATH, "//span[normalize-space()='Sponsored']"))
                        )
                        sponsored_labels = browser.find_elements(By.XPATH, "//span[normalize-space()='Sponsored']")
                    except TimeoutException:
                        sponsored_labels = []

                    ads_containers = []
                    for lbl in sponsored_labels:
                        try:
                            ad_container = lbl.find_element(By.XPATH, "./ancestor::div[contains(@class,'uEierd')]")
                            if ad_container not in ads_containers:
                                ads_containers.append(ad_container)
                        except:
                            pass

                    ads_on_page = []

                    for ad_index, ad in enumerate(ads_containers, start=1):
                        # Ad title
                        ad_name_text = "-"
                        for xp in [".//a//h3", ".//div[@role='heading']", ".//a/div[1]/span"]:
                            try:
                                t = ad.find_element(By.XPATH, xp).text.strip()
                                if t:
                                    ad_name_text = t
                                    break
                            except:
                                pass

                        # Ad URL
                        try:
                            raw_href = ad.find_element(By.XPATH, ".//a").get_attribute('href')
                            ad_url = normalize_url(raw_href)
                        except:
                            ad_url = "-"

                        # Dedup key
                        name_key = (ad_name_text or "-").strip().lower()
                        dom_key = normalized_domain(ad_url)
                        ad_unique_key = f"{name_key}|{dom_key}|{ad_url}"
                        if ad_unique_key in seen_keys or ad_url == "-":
                            continue
                        seen_keys.add(ad_unique_key)

                        # Subtext
                        ad_sub_text = "-"
                        for xp in [".//div[contains(@class,'Va3FIb')]", ".//div[contains(@class,'MUxGbd')]"]:
                            try:
                                s = ad.find_element(By.XPATH, xp).text.strip()
                                if s:
                                    ad_sub_text = s
                                    break
                            except:
                                pass

                        # Image
                        try:
                            img_url = ad.find_element(By.XPATH, ".//img").get_attribute("src") or "-"
                        except:
                            img_url = "-"

                        facebook, instagram, email, flag = fetch_ad_data(ad_url)

                        global_ad_rank += 1

                        ad_obj = {
                            "ad_url": ad_url,
                            "keyword": kw,
                            "city": location,
                            "google_page": page,
                            "rank_page": ad_index,
                            "rank_global": global_ad_rank,
                            "ad_name": ad_name_text,
                            "ad_subtext": ad_sub_text,
                            "image_url": img_url,
                            "facebook": facebook,
                            "instagram": instagram,
                            "email": email,
                            "flag": flag,
                            "screenshot": screenshot_path,
                            "scrape_time": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                        }
                        ads_on_page.append(ad_obj)

                    structured_ads[kw][f"page{page}"] = ads_on_page

        browser.quit()

        # 🔹 Save into DB + mark as completed
        insert_query = text("""
            INSERT INTO scraping_histories (scraping_request_id, response, status, created_at, updated_at)
            VALUES (:scraping_request_id, :response, :status, NOW(), NOW())
        """)
        with engine.begin() as conn:
            conn.execute(insert_query, {
                "scraping_request_id": scraping_request_id,
                "response": json.dumps(structured_ads),
                "status": "completed"
            })
            conn.execute(text("""
                UPDATE scraping_requests 
                SET status = 'completed', updated_at = NOW() 
                WHERE id = :id
            """), {"id": scraping_request_id})

        print(f"✅ Saved scraping history for request {scraping_request_id}")
        return {"status": "✅ Scraping finished", "scraping_request_id": scraping_request_id, "keywords": len(keywords)}

    except Exception as e:
        print("❌ Scraping failed:", e)
        # 🔹 Mark request as failed
        with engine.begin() as conn:
            conn.execute(text("""
                UPDATE scraping_requests 
                SET status = 'failed', updated_at = NOW() 
                WHERE id = :id
            """), {"id": scraping_request_id})

        return {"status": "❌ Failed", "error": str(e), "scraping_request_id": scraping_request_id}


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8001)
