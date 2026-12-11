from dotenv import load_dotenv

# Load .env before any module reads environment variables into its constants. A package's
# __init__ runs before any of its modules are imported, so this holds whatever the import order.
load_dotenv()
