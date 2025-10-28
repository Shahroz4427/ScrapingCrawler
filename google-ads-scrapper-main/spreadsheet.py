import gspread
from google.oauth2.service_account import Credentials

# -------------------------------
# 1️⃣ Access spreadsheet
# -------------------------------
def access_spreadsheet():
    SCOPES = ['https://www.googleapis.com/auth/spreadsheets', 'https://www.googleapis.com/auth/drive']
    creds = Credentials.from_service_account_file('client_secret.json', scopes=SCOPES)
    client = gspread.authorize(creds)

    # Open by spreadsheet ID
    spreadsheet_id = "1kah3WJ-ntiJIpf83v-4mXW2Yj_pGzI1dtTLUotel_yk"
    spreadsheet = client.open_by_key(spreadsheet_id)
    return spreadsheet

# -------------------------------
# 2️⃣ Return all rows from Key Words sheet
# -------------------------------
def return_values(spreadsheet):
    return spreadsheet.worksheet("Key Words").get_all_records()

# -------------------------------
# 3️⃣ Return all rows from General sheet
# -------------------------------
def return_values2(spreadsheet):
    return spreadsheet.worksheet("General").get_all_records()

# -------------------------------
# 4️⃣ Append a row to any sheet
# -------------------------------
def append_row(sheet, row_data):
    """
    sheet: worksheet object
    row_data: list of values
    """
    sheet.append_row(row_data, value_input_option='RAW')
