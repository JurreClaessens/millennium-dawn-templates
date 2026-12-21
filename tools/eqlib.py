# Shared helpers for the per-nation equipment data: role and hull of an equipment type id.
import json, re
Q = json.load(open('data/md-equipment.json', encoding='utf-8'))
E, R = Q['equipment'], Q['roles']
KEYS = sorted([k for k, v in E.items() if v['arch']] + list(R), key=len, reverse=True)
ROLES = {  # short code -> (role id, label, group)
 'MBT': ('medium_tank_chassis', 'Main battle tank', 'Ground'), 'IFV': ('medium_tank_flame_chassis', 'Infantry fighting vehicle', 'Ground'),
 'APC': ('medium_tank_amphibious_chassis', 'Armoured personnel carrier', 'Ground'), 'LT': ('medium_tank_destroyer_chassis', 'Light tank / recce vehicle', 'Ground'),
 'SPG': ('medium_tank_artillery_chassis', 'Self-propelled artillery', 'Ground'), 'MLRS': ('medium_tank_rocket_chassis', 'Rocket artillery', 'Ground'),
 'SPAA': ('medium_tank_aa_chassis', 'Self-propelled air defence', 'Ground'),
 'AH': ('heavy_tank_chassis', 'Attack helicopter', 'Helicopters'), 'TH': ('heavy_tank_amphibious_chassis', 'Transport helicopter', 'Helicopters'),
 'LF': ('small_plane_airframe', 'Light fighter', 'Air'), 'LMR': ('small_plane_strike_airframe', 'Light multirole fighter', 'Air'),
 'LCAS': ('small_plane_cas_airframe', 'Light attack aircraft', 'Air'), 'UAV': ('small_plane_suicide_airframe', 'Combat drone', 'Air'),
 'LNB': ('small_plane_naval_bomber_airframe', 'Light naval strike', 'Air'),
 'MRF': ('medium_plane_airframe', 'Multirole fighter', 'Air'), 'ASF': ('medium_plane_fighter_airframe', 'Air superiority fighter', 'Air'),
 'CAS': ('medium_plane_cas_airframe', 'Strike / attack aircraft', 'Air'), 'MPA': ('medium_plane_maritime_patrol_airframe', 'Naval strike aircraft', 'Air'),
 'MTRA': ('medium_plane_air_transport_airframe', 'Medium transport', 'Air'),
 'BMB': ('large_plane_airframe', 'Strategic bomber', 'Air'), 'AEW': ('large_plane_awacs_airframe', 'AWACS / recon aircraft', 'Air'),
 'LRMP': ('large_plane_maritime_patrol_airframe', 'Maritime patrol aircraft', 'Air'), 'TRA': ('large_plane_air_transport_airframe', 'Transport aircraft', 'Air'),
 'GUN': ('large_plane_cas_airframe', 'Gunship', 'Air'),
 'CVMR': ('cv_medium_plane_airframe', 'Carrier multirole fighter', 'Carrier air'), 'CVF': ('cv_medium_plane_fighter_airframe', 'Carrier fighter', 'Carrier air'),
 'CVCAS': ('cv_medium_plane_cas_airframe', 'Carrier strike aircraft', 'Carrier air'), 'CVL': ('cv_small_plane_strike_airframe', 'Carrier light fighter / STOVL', 'Carrier air'),
 'CVLF': ('cv_small_plane_airframe', 'Carrier light fighter', 'Carrier air'), 'CVAEW': ('cv_medium_plane_scout_airframe', 'Carrier AEW aircraft', 'Carrier air'),
 'CVMPA': ('cv_medium_plane_maritime_patrol_airframe', 'Carrier ASW aircraft', 'Carrier air'), 'CVUAV': ('cv_small_plane_suicide_airframe', 'Carrier drone', 'Carrier air'),
 'PB': ('patrol_boat', 'Patrol boat', 'Naval'), 'CORV': ('corvette', 'Corvette', 'Naval'), 'SCORV': ('stealth_corvette', 'Stealth corvette', 'Naval'),
 'FF': ('frigate', 'Frigate', 'Naval'), 'SFF': ('stealth_frigate', 'Stealth frigate', 'Naval'), 'DD': ('destroyer', 'Destroyer', 'Naval'),
 'SDD': ('stealth_destroyer', 'Stealth destroyer', 'Naval'), 'CG': ('cruiser', 'Cruiser', 'Naval'), 'BC': ('battle_cruiser', 'Battlecruiser', 'Naval'),
 'BB': ('battleship', 'Battleship', 'Naval'), 'LHD': ('helicopter_operator', 'Amphibious / helicopter ship', 'Naval'), 'CV': ('carrier', 'Aircraft carrier', 'Naval'),
 'SSK': ('attack_submarine', 'Attack submarine', 'Naval'), 'SSBN': ('missile_submarine', 'Ballistic missile submarine', 'Naval'),
}
BYROLE = {v[0]: k for k, v in ROLES.items()}
def role_of(t):
    if t in E and not E[t]['arch']: return E[t]['parent']
    for k in KEYS:
        if t == k or t.startswith(k + '_'): return k
    return None
def base_arch(role): return R[role]['base'] if role in R else role
def hull_of(t):
    """The hull (equipment entry of the base archetype) behind a type id, e.g. medium_tank_flame_chassis_2 -> medium_tank_chassis_2."""
    if t in E and not E[t]['arch']:
        p = E[t]['parent']
        return t if p not in R else t
    r = role_of(t)
    if r in R:
        b = R[r]['base']; h = b + t[len(r):]
        return h if h in E else None
    return t if t in E else None
