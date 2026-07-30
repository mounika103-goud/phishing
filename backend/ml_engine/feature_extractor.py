import re
from urllib.parse import urlparse

def extract_url_features(url: str) -> dict:
    """
    Extracts features from a given URL for machine learning classification.
    """
    if not url.startswith(('http://', 'https://')):
        url = 'http://' + url
        
    parsed_url = urlparse(url)
    domain = parsed_url.netloc
    path = parsed_url.path
    
    features = {
        'url_length': len(url),
        'domain_length': len(domain),
        'path_length': len(path),
        'has_https': 1 if parsed_url.scheme == 'https' else 0,
        'has_ip': 1 if re.match(r'^\d{1,3}(\.\d{1,3}){3}$', domain) else 0,
        'num_dots_in_domain': domain.count('.'),
        'num_hyphens_in_domain': domain.count('-'),
        'has_at_symbol': 1 if '@' in url else 0,
        'has_double_slash_in_path': 1 if '//' in path else 0,
    }
    
    return features
