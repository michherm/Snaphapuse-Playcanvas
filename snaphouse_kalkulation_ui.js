// ============================================================================
// SnapHouse — VOLLSTÄNDIGE KALKULATION (Modal + Einstellungen + PDF/Print)
// PlayCanvas Script Name: "snapHouseKalkulation"
// Exposes: window.SH_showKalkulation(qtyMap), window.SH_KALK, window.SH_KALK_saveProject, window.SH_KALK_loadProject
// ============================================================================

// ── Kostendaten (208 Blöcke aus WikiHouse CSV) ───────────────────────────────
// sh=Platten, mh=Masch.Std, ah=Mont.Std, im=Dämmung m², ir=Dämmpreis/m²,
// fp=Befestigungspacks, fr=Befestigungspreis/Pack, ms=Masse kg, it=Dämmtyp(m/h/p)
var SH_KALK_DATA={"SKYLARK250_WALL-S10-1":{"sh":0.9,"mh":0.5,"ah":0.5,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":21.0,"it":"m"},"SKYLARK250_WALL-S10-2":{"sh":0.8,"mh":0.4,"ah":0.3,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":19.0,"it":"m"},"SKYLARK250_WALL-S10+4":{"sh":0.9,"mh":0.5,"ah":0.3,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":21.0,"it":"m"},"SKYLARK250_WALL-S10+3":{"sh":0.8,"mh":0.4,"ah":0.3,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":19.0,"it":"m"},"SKYLARK250_WALL-S10+5":{"sh":1.0,"mh":0.5,"ah":0.3,"im":0.7273,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":23.0,"it":"m"},"SKYLARK250_WALL-S10-6":{"sh":1.0,"mh":0.5,"ah":0.3,"im":0.7273,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":23.0,"it":"m"},"SKYLARK250_WALL-S10-8":{"sh":1.2,"mh":0.6,"ah":0.3,"im":0.9091,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":28.0,"it":"m"},"SKYLARK250_WALL-S10+7":{"sh":1.1,"mh":0.6,"ah":0.3,"im":0.9091,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":26.0,"it":"m"},"SKYLARK250_WALL-S10-5R":{"sh":1.1,"mh":0.6,"ah":0.5,"im":1.0909,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":26.0,"it":"m"},"SKYLARK250_WALL-S10+6R":{"sh":1.2,"mh":0.6,"ah":0.5,"im":1.0909,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":28.0,"it":"m"},"SKYLARK250_WALL-S10+7R":{"sh":1.5,"mh":0.8,"ah":0.5,"im":1.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":35.0,"it":"m"},"SKYLARK250_WALL-S10-8R":{"sh":1.5,"mh":0.8,"ah":0.5,"im":1.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":35.0,"it":"m"},"SKYLARK250_WALL-S10-9R":{"sh":1.5,"mh":0.8,"ah":0.5,"im":1.4545,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":35.0,"it":"m"},"SKYLARK250_WALL-G42-1":{"sh":1.5,"mh":0.8,"ah":0.5,"im":1.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":31.0,"it":"m"},"SKYLARK250_WALL-G42-2":{"sh":1.5,"mh":0.8,"ah":0.5,"im":1.0909,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":27.0,"it":"m"},"SKYLARK250_WALL-G42-3":{"sh":1.8,"mh":0.9,"ah":0.5,"im":1.4545,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":33.0,"it":"m"},"SKYLARK250_WALL-G42-3R":{"sh":1.5,"mh":0.8,"ah":0.5,"im":1.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":27.0,"it":"m"},"SKYLARK250_WALL-G42-3R2":{"sh":1.8,"mh":0.9,"ah":0.5,"im":1.4545,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":33.0,"it":"m"},"SKYLARK250_WALL-G42-4R":{"sh":2.5,"mh":1.3,"ah":0.5,"im":1.6364,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":39.0,"it":"m"},"SKYLARK250_WALL-G42-4R2":{"sh":2.5,"mh":1.3,"ah":0.5,"im":1.8182,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":39.0,"it":"m"},"SKYLARK250_WALL-G42-4":{"sh":2.5,"mh":1.3,"ah":0.5,"im":1.8182,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":39.0,"it":"m"},"SKYLARK250_WALL-G42-5R":{"sh":2.5,"mh":1.3,"ah":0.5,"im":2.0,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":46.0,"it":"m"},"SKYLARK250_WALL-G42-6":{"sh":2.5,"mh":1.3,"ah":0.5,"im":1.8182,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":39.0,"it":"m"},"SKYLARK250_WALL-G42-6R2":{"sh":2.5,"mh":1.3,"ah":0.5,"im":1.8182,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":39.0,"it":"m"},"SKYLARK250_WALL-G42-7":{"sh":2.0,"mh":1.0,"ah":0.5,"im":1.4545,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK250_WALL-G42-7R2":{"sh":2.0,"mh":1.0,"ah":0.5,"im":1.4545,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK250_WALL-G42-8":{"sh":1.5,"mh":0.8,"ah":0.5,"im":1.0909,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":27.0,"it":"m"},"SKYLARK250_WALL-G42-9":{"sh":1.5,"mh":0.8,"ah":0.5,"im":1.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":31.0,"it":"m"},"SKYLARK250_WALL-S10+1":{"sh":0.9,"mh":0.5,"ah":0.5,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":21.0,"it":"m"},"SKYLARK250_WALL-S10+2":{"sh":0.8,"mh":0.4,"ah":0.3,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":19.0,"it":"m"},"SKYLARK250_WALL-S10-3":{"sh":0.8,"mh":0.4,"ah":0.3,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":19.0,"it":"m"},"SKYLARK250_WALL-S10-7":{"sh":1.1,"mh":0.6,"ah":0.3,"im":0.9091,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":26.0,"it":"m"},"SKYLARK250_WALL-S10+6":{"sh":1.0,"mh":0.5,"ah":0.3,"im":0.7273,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":23.0,"it":"m"},"SKYLARK250_WALL-S10-4":{"sh":0.9,"mh":0.5,"ah":0.3,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":21.0,"it":"m"},"SKYLARK250_WALL-S10+8":{"sh":1.2,"mh":0.6,"ah":0.3,"im":0.9091,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":28.0,"it":"m"},"SKYLARK250_WALL-S10+5R":{"sh":1.1,"mh":0.6,"ah":0.5,"im":1.0909,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":26.0,"it":"m"},"SKYLARK250_WALL-S10+8R":{"sh":1.5,"mh":0.8,"ah":0.5,"im":1.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":35.0,"it":"m"},"SKYLARK250_WALL-S10+9R":{"sh":1.5,"mh":0.8,"ah":0.5,"im":1.4545,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":35.0,"it":"m"},"SKYLARK250_WALL-S10-6R":{"sh":1.2,"mh":0.6,"ah":0.5,"im":1.0909,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":28.0,"it":"m"},"SKYLARK250_WALL-S10-7R":{"sh":1.5,"mh":0.8,"ah":0.5,"im":1.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":35.0,"it":"m"},"SKYLARK250_WALL-S10-5":{"sh":1.0,"mh":0.5,"ah":0.3,"im":0.7273,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":23.0,"it":"m"},"SKYLARK250_WALL-S":{"sh":1.5,"mh":0.8,"ah":0.5,"im":1.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":35.0,"it":"m"},"SKYLARK250_CORNER-S":{"sh":1.3,"mh":0.6,"ah":0.3,"im":0.7273,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":26.0,"it":"m"},"SKYLARK250_WALL-M":{"sh":2.0,"mh":1.0,"ah":0.5,"im":1.4545,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":36.0,"it":"m"},"SKYLARK250_CORNER-M":{"sh":1.3,"mh":0.6,"ah":0.3,"im":0.9091,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":29.0,"it":"m"},"SKYLARK250_WALL-L":{"sh":2.3,"mh":1.1,"ah":0.5,"im":1.6364,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":53.0,"it":"m"},"SKYLARK250_CORNER-L":{"sh":1.8,"mh":0.9,"ah":0.3,"im":0.9091,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":37.0,"it":"m"},"SKYLARK250_CORNER-XL":{"sh":1.8,"mh":0.9,"ah":0.5,"im":1.0909,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":33.0,"it":"m"},"SKYLARK250_WALL-XL":{"sh":2.5,"mh":1.3,"ah":0.8,"im":1.8182,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":52.0,"it":"m"},"SKYLARK250_WINDOW-S1":{"sh":1.8,"mh":0.9,"ah":0.3,"im":0.3636,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK250_DOOR-S1":{"sh":2.0,"mh":1.0,"ah":0.2,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":47.0,"it":"m"},"SKYLARK250_WINDOW-S2":{"sh":2.8,"mh":1.4,"ah":0.3,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":66.0,"it":"m"},"SKYLARK250_WINDOW-S3":{"sh":1.8,"mh":0.9,"ah":0.3,"im":0.3636,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK250_WINDOW-S4":{"sh":2.1,"mh":1.1,"ah":0.3,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":44.0,"it":"m"},"SKYLARK250_DOOR-S2":{"sh":2.8,"mh":1.4,"ah":0.2,"im":0.9091,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":51.0,"it":"m"},"SKYLARK250_WINDOW-M1":{"sh":2.0,"mh":1.0,"ah":0.3,"im":0.3636,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":47.0,"it":"m"},"SKYLARK250_DOOR-M1":{"sh":2.0,"mh":1.0,"ah":0.2,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":47.0,"it":"m"},"SKYLARK250_WINDOW-M2":{"sh":2.8,"mh":1.4,"ah":0.3,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":66.0,"it":"m"},"SKYLARK250_WINDOW-M3":{"sh":1.8,"mh":0.9,"ah":0.3,"im":0.3636,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK250_WINDOW-M4":{"sh":2.1,"mh":1.1,"ah":0.3,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":49.0,"it":"m"},"SKYLARK250_DOOR-M2":{"sh":4.0,"mh":2.0,"ah":0.2,"im":0.9091,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":73.0,"it":"m"},"SKYLARK250_WINDOW-L1":{"sh":2.1,"mh":1.1,"ah":0.3,"im":0.3636,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":49.0,"it":"m"},"SKYLARK250_WINDOW-L3":{"sh":2.0,"mh":1.0,"ah":0.3,"im":0.3636,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":36.0,"it":"m"},"SKYLARK250_WINDOW-L2":{"sh":3.0,"mh":1.5,"ah":0.3,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":70.0,"it":"m"},"SKYLARK250_WINDOW-L4":{"sh":2.5,"mh":1.3,"ah":0.3,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":46.0,"it":"m"},"SKYLARK250_DOOR-L1":{"sh":2.1,"mh":1.1,"ah":0.2,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":49.0,"it":"m"},"SKYLARK250_DOOR-L2":{"sh":3.2,"mh":1.6,"ah":0.2,"im":0.9091,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":50.0,"it":"m"},"SKYLARK250_DOOR-XL1":{"sh":2.5,"mh":1.3,"ah":0.2,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":59.0,"it":"m"},"SKYLARK250_WINDOW-XL1":{"sh":2.3,"mh":1.2,"ah":0.5,"im":0.3636,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":54.0,"it":"m"},"SKYLARK250_WINDOW-XL2":{"sh":3.0,"mh":1.5,"ah":0.5,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":70.0,"it":"m"},"SKYLARK250_WINDOW-XL3":{"sh":2.5,"mh":1.3,"ah":0.5,"im":0.3636,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":59.0,"it":"m"},"SKYLARK250_WINDOW-XL4":{"sh":2.8,"mh":1.4,"ah":0.5,"im":0.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":66.0,"it":"m"},"SKYLARK250_DOOR-XL2":{"sh":2.8,"mh":1.4,"ah":0.2,"im":0.9091,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":44.0,"it":"m"},"SKYLARK250_FLOOR-XXS-0":{"sh":3.5,"mh":1.8,"ah":0.2,"im":2.1818,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":73.0,"it":"m"},"SKYLARK250_END-XXS-0":{"sh":2.0,"mh":1.0,"ah":0.3,"im":1.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK250_FLOOR-XXS-1":{"sh":3.0,"mh":1.5,"ah":0.2,"im":2.1818,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":70.0,"it":"m"},"SKYLARK250_END-XXS-1":{"sh":2.0,"mh":1.0,"ah":0.3,"im":1.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK250_XFLOOR-XXS-0":{"sh":4.0,"mh":2.0,"ah":0.2,"im":2.1818,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":73.0,"it":"m"},"SKYLARK250_FLOOR-XS-0":{"sh":3.8,"mh":1.9,"ah":0.3,"im":2.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":69.0,"it":"m"},"SKYLARK250_END-XS-0":{"sh":2.3,"mh":1.2,"ah":0.3,"im":1.4545,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":48.0,"it":"m"},"SKYLARK250_FLOOR-XS-1":{"sh":3.5,"mh":1.8,"ah":0.3,"im":2.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":64.0,"it":"m"},"SKYLARK250_END-XS-1":{"sh":2.3,"mh":1.2,"ah":0.3,"im":1.4545,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":48.0,"it":"m"},"SKYLARK250_XFLOOR-XS-0":{"sh":5.0,"mh":2.5,"ah":0.3,"im":2.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":104.0,"it":"m"},"SKYLARK250_FLOOR-S-0":{"sh":4.0,"mh":2.0,"ah":0.5,"im":2.9091,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":83.0,"it":"m"},"SKYLARK250_END-S-0":{"sh":2.6,"mh":1.3,"ah":0.5,"im":1.6364,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":54.0,"it":"m"},"SKYLARK250_FLOOR-S-1":{"sh":4.0,"mh":2.0,"ah":0.5,"im":2.9091,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":94.0,"it":"m"},"SKYLARK250_END-S-1":{"sh":2.6,"mh":1.3,"ah":0.5,"im":1.6364,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":54.0,"it":"m"},"SKYLARK250_XFLOOR-S-0":{"sh":5.5,"mh":2.8,"ah":0.5,"im":2.9091,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":100.0,"it":"m"},"SKYLARK250_FLOOR-M-0":{"sh":4.3,"mh":2.2,"ah":0.8,"im":3.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":101.0,"it":"m"},"SKYLARK250_END-M-0":{"sh":3.0,"mh":1.5,"ah":0.5,"im":1.8182,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":62.0,"it":"m"},"SKYLARK250_FLOOR-M-1":{"sh":4.3,"mh":2.2,"ah":0.8,"im":3.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":101.0,"it":"m"},"SKYLARK250_END-M-1":{"sh":3.0,"mh":1.5,"ah":0.5,"im":1.8182,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":62.0,"it":"m"},"SKYLARK250_XFLOOR-M-0":{"sh":6.0,"mh":3.0,"ah":0.8,"im":3.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":109.0,"it":"m"},"SKYLARK250_FLOOR-L-0":{"sh":4.8,"mh":2.4,"ah":1.0,"im":3.6364,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":112.0,"it":"m"},"SKYLARK250_END-L-0":{"sh":3.3,"mh":1.7,"ah":0.5,"im":2.0,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":69.0,"it":"m"},"SKYLARK250_FLOOR-L-1":{"sh":4.8,"mh":2.4,"ah":1.0,"im":3.6364,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":112.0,"it":"m"},"SKYLARK250_END-L-1":{"sh":3.3,"mh":1.7,"ah":0.5,"im":2.0,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":69.0,"it":"m"},"SKYLARK250_XFLOOR-L-0":{"sh":6.2,"mh":3.1,"ah":1.0,"im":3.6364,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":113.0,"it":"m"},"SKYLARK250_ROOF-XXS10":{"sh":3.5,"mh":1.8,"ah":0.2,"im":2.1818,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":73.0,"it":"m"},"SKYLARK250_ROOF-XXS42":{"sh":2.0,"mh":1.0,"ah":0.2,"im":2.1818,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":47.0,"it":"m"},"SKYLARK250_SKYLIGHT-XXS":{"sh":3.7,"mh":1.9,"ah":0.2,"im":4.3636,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":87.0,"it":"m"},"SKYLARK250_ROOF-XS10":{"sh":4.0,"mh":2.0,"ah":0.3,"im":2.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":94.0,"it":"m"},"SKYLARK250_ROOF-XS42":{"sh":2.5,"mh":1.3,"ah":0.3,"im":2.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":52.0,"it":"m"},"SKYLARK250_SKYLIGHT-XS":{"sh":4.0,"mh":2.0,"ah":0.3,"im":5.0909,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":94.0,"it":"m"},"SKYLARK250_ROOF-S10":{"sh":4.2,"mh":2.1,"ah":0.5,"im":2.9091,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":76.0,"it":"m"},"SKYLARK250_ROOF-S42":{"sh":2.8,"mh":1.4,"ah":0.5,"im":2.9091,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":51.0,"it":"m"},"SKYLARK250_SKYLIGHT-S":{"sh":4.8,"mh":2.4,"ah":0.5,"im":5.8182,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":100.0,"it":"m"},"SKYLARK250_ROOF-M10":{"sh":4.8,"mh":2.4,"ah":0.8,"im":3.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":100.0,"it":"m"},"SKYLARK250_ROOF-M42":{"sh":3.1,"mh":1.6,"ah":0.8,"im":3.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":73.0,"it":"m"},"SKYLARK250_SKYLIGHT-M":{"sh":5.1,"mh":2.6,"ah":0.8,"im":6.5455,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":106.0,"it":"m"},"SKYLARK250_ROOF-L10":{"sh":5.0,"mh":2.5,"ah":1.0,"im":3.6364,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":117.0,"it":"m"},"SKYLARK250_ROOF-L42":{"sh":3.5,"mh":1.8,"ah":1.0,"im":3.6364,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":73.0,"it":"m"},"SKYLARK250_SKYLIGHT-L":{"sh":6.0,"mh":3.0,"ah":1.0,"im":7.2727,"ir":6.3371,"fp":0.1,"fr":6.9132,"ms":140.0,"it":"m"},"SKYLARK250_STAIR-S1":{"sh":3.0,"mh":1.5,"ah":0.5,"im":0,"ir":0.0,"fp":0.1,"fr":6.9132,"ms":55.0,"it":"m"},"SKYLARK250_STAIR-M1":{"sh":3.0,"mh":1.5,"ah":0.5,"im":0,"ir":0.0,"fp":0.1,"fr":6.9132,"ms":62.0,"it":"m"},"SKYLARK250_STAIR-L1":{"sh":3.5,"mh":1.8,"ah":0.5,"im":0,"ir":0.0,"fp":0.1,"fr":6.9132,"ms":73.0,"it":"m"},"SKYLARK250_STAIR-XL1":{"sh":4.0,"mh":2.0,"ah":0.5,"im":0,"ir":0.0,"fp":0.1,"fr":6.9132,"ms":83.0,"it":"m"},"SKYLARK250_TIES":{"sh":0.0,"mh":0.0,"ah":0.0,"im":0,"ir":0.0,"fp":0,"fr":0.0,"ms":0.0,"it":"m"},"SKYLARK200_WALL-G42-1":{"sh":1.0,"mh":0.5,"ah":0.3,"im":1.1111,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":23.0,"it":"m"},"SKYLARK200_WALL-G42-2":{"sh":1.1,"mh":0.6,"ah":0.3,"im":1.1111,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":23.0,"it":"m"},"SKYLARK200_WALL-G42-2R":{"sh":1.1,"mh":0.6,"ah":0.3,"im":1.1111,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":23.0,"it":"m"},"SKYLARK200_WALL-G42-3":{"sh":1.6,"mh":0.8,"ah":0.3,"im":1.3333,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":29.0,"it":"m"},"SKYLARK200_WALL-G42-3R2":{"sh":1.8,"mh":0.9,"ah":0.3,"im":1.3333,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":33.0,"it":"m"},"SKYLARK200_WALL-G42-4R":{"sh":2.0,"mh":1.0,"ah":0.3,"im":1.5556,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK200_WALL-G42-5":{"sh":1.8,"mh":0.9,"ah":0.3,"im":1.3333,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":33.0,"it":"m"},"SKYLARK200_WALL-G42-5R2":{"sh":1.8,"mh":0.9,"ah":0.3,"im":1.3333,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":33.0,"it":"m"},"SKYLARK200_WALL-G42-6":{"sh":1.0,"mh":0.5,"ah":0.3,"im":1.1111,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":23.0,"it":"m"},"SKYLARK200_WALL-G42-6R":{"sh":1.1,"mh":0.6,"ah":0.3,"im":1.1111,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":23.0,"it":"m"},"SKYLARK200_WALL-G42-7":{"sh":1.0,"mh":0.5,"ah":0.3,"im":1.1111,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":23.0,"it":"m"},"SKYLARK200_WALL-S":{"sh":1.5,"mh":0.8,"ah":0.3,"im":1.3333,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":35.0,"it":"m"},"SKYLARK200_CORNER-S":{"sh":1.0,"mh":0.5,"ah":0.5,"im":0.6667,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":21.0,"it":"m"},"SKYLARK200_CORNER-M":{"sh":1.0,"mh":0.5,"ah":0.3,"im":0.6667,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":23.0,"it":"m"},"SKYLARK200_WALL-M":{"sh":1.8,"mh":0.9,"ah":0.3,"im":1.5556,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":41.0,"it":"m"},"SKYLARK200_WALL-L":{"sh":2.0,"mh":1.0,"ah":0.3,"im":1.7778,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":47.0,"it":"m"},"SKYLARK200_CORNER-L":{"sh":1.3,"mh":0.7,"ah":0.3,"im":0.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":27.0,"it":"m"},"SKYLARK200_CORNER-XL":{"sh":1.5,"mh":0.8,"ah":0.5,"im":0.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":35.0,"it":"m"},"SKYLARK200_WALL-XL":{"sh":2.2,"mh":1.1,"ah":0.5,"im":2.0,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":46.0,"it":"m"},"SKYLARK200_WINDOW-S1":{"sh":1.5,"mh":0.8,"ah":0.5,"im":0.2222,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":27.0,"it":"m"},"SKYLARK200_DOOR-S1":{"sh":1.5,"mh":0.8,"ah":0.5,"im":0.4444,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":35.0,"it":"m"},"SKYLARK200_WINDOW-S2":{"sh":2.1,"mh":1.1,"ah":0.5,"im":0.4444,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":38.0,"it":"m"},"SKYLARK200_WINDOW-S3":{"sh":1.3,"mh":0.7,"ah":0.5,"im":0.2222,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":27.0,"it":"m"},"SKYLARK200_WINDOW-S4":{"sh":1.9,"mh":1.0,"ah":0.5,"im":0.4444,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":44.0,"it":"m"},"SKYLARK200_DOOR-S2":{"sh":2.1,"mh":1.1,"ah":0.0,"im":0.6667,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":44.0,"it":"m"},"SKYLARK200_WINDOW-M1":{"sh":1.7,"mh":0.9,"ah":0.5,"im":0.2222,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":35.0,"it":"m"},"SKYLARK200_DOOR-M1":{"sh":1.7,"mh":0.9,"ah":0.5,"im":0.4444,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":40.0,"it":"m"},"SKYLARK200_WINDOW-M2":{"sh":2.6,"mh":1.3,"ah":0.5,"im":0.4444,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":54.0,"it":"m"},"SKYLARK200_WINDOW-M3":{"sh":1.4,"mh":0.7,"ah":0.5,"im":0.2222,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":33.0,"it":"m"},"SKYLARK200_WINDOW-M4":{"sh":2.0,"mh":1.0,"ah":0.5,"im":0.4444,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK200_DOOR-M2":{"sh":2.1,"mh":1.1,"ah":0.0,"im":0.6667,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":49.0,"it":"m"},"SKYLARK200_DOOR-L1":{"sh":1.8,"mh":0.9,"ah":0.5,"im":0.4444,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":33.0,"it":"m"},"SKYLARK200_WINDOW-L1":{"sh":1.8,"mh":0.9,"ah":0.5,"im":0.2222,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":33.0,"it":"m"},"SKYLARK200_WINDOW-L2":{"sh":2.8,"mh":1.4,"ah":0.5,"im":0.4444,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":51.0,"it":"m"},"SKYLARK200_WINDOW-L3":{"sh":1.5,"mh":0.8,"ah":0.5,"im":0.2222,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":31.0,"it":"m"},"SKYLARK200_WINDOW-L4":{"sh":2.1,"mh":1.1,"ah":0.5,"im":0.4444,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":44.0,"it":"m"},"SKYLARK200_DOOR-L2":{"sh":2.8,"mh":1.4,"ah":0.0,"im":0.6667,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":58.0,"it":"m"},"SKYLARK200_WINDOW-XL2":{"sh":2.8,"mh":1.4,"ah":0.5,"im":0.4444,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":66.0,"it":"m"},"SKYLARK200_WINDOW-XL1":{"sh":1.9,"mh":1.0,"ah":0.5,"im":0.2222,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":44.0,"it":"m"},"SKYLARK200_DOOR-XL1":{"sh":2.0,"mh":1.0,"ah":0.8,"im":0.4444,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK200_WINDOW-XL3":{"sh":1.8,"mh":0.9,"ah":0.5,"im":0.2222,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK200_WINDOW-XL4":{"sh":2.1,"mh":1.1,"ah":0.5,"im":0.4444,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":44.0,"it":"m"},"SKYLARK200_DOOR-XL2":{"sh":2.8,"mh":1.4,"ah":0.0,"im":0.6667,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":58.0,"it":"m"},"SKYLARK200_END-XXXS-0":{"sh":1.3,"mh":0.7,"ah":0.5,"im":0.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":27.0,"it":"m"},"SKYLARK200_FLOOR-XXXS-0":{"sh":2.3,"mh":1.2,"ah":0.3,"im":1.7778,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":48.0,"it":"m"},"SKYLARK200_FLOOR-XXXS-1":{"sh":2.3,"mh":1.1,"ah":0.3,"im":1.7778,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":47.0,"it":"m"},"SKYLARK200_END-XXXS-1":{"sh":1.3,"mh":0.7,"ah":0.5,"im":0.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":27.0,"it":"m"},"SKYLARK200_XFLOOR-XXXS-0":{"sh":4.8,"mh":2.4,"ah":0.2,"im":1.7778,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":87.0,"it":"m"},"SKYLARK150_END-XXXS-0":{"sh":1.0,"mh":0.5,"ah":0.3,"im":0.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":21.0,"it":"m"},"SKYLARK150_FLOOR-XXXS-0":{"sh":2.0,"mh":1.0,"ah":0.3,"im":0.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK200_END-XXS-0":{"sh":1.5,"mh":0.8,"ah":0.3,"im":1.1111,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":35.0,"it":"m"},"SKYLARK200_FLOOR-XXS-0":{"sh":2.6,"mh":1.3,"ah":0.3,"im":2.2222,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":54.0,"it":"m"},"SKYLARK200_FLOOR-XXS-1":{"sh":2.8,"mh":1.4,"ah":0.3,"im":2.2222,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":58.0,"it":"m"},"SKYLARK200_END-XXS-1":{"sh":1.5,"mh":0.8,"ah":0.3,"im":1.1111,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":31.0,"it":"m"},"SKYLARK200_XFLOOR-XXS-0":{"sh":3.8,"mh":1.9,"ah":0.3,"im":2.2222,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":69.0,"it":"m"},"SKYLARK200_FLOOR-XS-0":{"sh":3.0,"mh":1.5,"ah":0.3,"im":2.6667,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":70.0,"it":"m"},"SKYLARK200_END-XS-0":{"sh":1.8,"mh":0.9,"ah":0.3,"im":1.1111,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK200_FLOOR-XS-1":{"sh":3.3,"mh":1.6,"ah":0.3,"im":2.6667,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":68.0,"it":"m"},"SKYLARK200_END-XS-1":{"sh":2.0,"mh":1.0,"ah":0.3,"im":1.1111,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":47.0,"it":"m"},"SKYLARK200_XFLOOR-XS-0":{"sh":3.2,"mh":1.6,"ah":0.4,"im":2.6667,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":58.0,"it":"m"},"SKYLARK200_FLOOR-S-0":{"sh":3.5,"mh":1.8,"ah":0.5,"im":2.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":82.0,"it":"m"},"SKYLARK200_END-S-0":{"sh":2.1,"mh":1.1,"ah":0.5,"im":1.3333,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":49.0,"it":"m"},"SKYLARK200_FLOOR-S-1":{"sh":3.8,"mh":1.9,"ah":0.5,"im":2.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":79.0,"it":"m"},"SKYLARK200_END-S-1":{"sh":2.1,"mh":1.1,"ah":0.5,"im":1.3333,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":49.0,"it":"m"},"SKYLARK200_XFLOOR-S-0":{"sh":2.7,"mh":1.4,"ah":0.5,"im":2.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":49.0,"it":"m"},"SKYLARK200_ROOF-XXXS":{"sh":2.0,"mh":1.0,"ah":0.3,"im":1.7778,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":47.0,"it":"m"},"SKYLARK200_VERGE-XXXS":{"sh":1.5,"mh":0.8,"ah":0.3,"im":0.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":27.0,"it":"m"},"SKYLARK200_ROOF-42-XXXS":{"sh":1.5,"mh":0.8,"ah":0.3,"im":1.7778,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":35.0,"it":"m"},"SKYLARK200_SKYLIGHT-XXXS":{"sh":3.5,"mh":1.8,"ah":0.5,"im":3.5556,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":64.0,"it":"m"},"SKYLARK150_SKYLIGHT-XXXS":{"sh":1.7,"mh":0.9,"ah":0.3,"im":0.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":31.0,"it":"m"},"SKYLARK150_ROOF-XXXS":{"sh":2.0,"mh":1.0,"ah":0.3,"im":0.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK150_VERGE-XXXS":{"sh":1.0,"mh":0.5,"ah":0.3,"im":0.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":23.0,"it":"m"},"SKYLARK150_VERGE+XXXS":{"sh":1.0,"mh":0.5,"ah":0.3,"im":0.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":23.0,"it":"m"},"SKYLARK200_VERGE+XXXS":{"sh":1.5,"mh":0.8,"ah":0.3,"im":0.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":27.0,"it":"m"},"SKYLARK200_VERGE-XXS":{"sh":1.6,"mh":0.8,"ah":0.3,"im":1.1111,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":29.0,"it":"m"},"SKYLARK200_ROOF-XXS":{"sh":2.5,"mh":1.3,"ah":0.3,"im":2.2222,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":52.0,"it":"m"},"SKYLARK200_ROOF-42-XXS":{"sh":1.8,"mh":0.9,"ah":0.3,"im":2.2222,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":37.0,"it":"m"},"SKYLARK200_SKYLIGHT-XXS":{"sh":3.0,"mh":1.5,"ah":0.6,"im":4.4444,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":70.0,"it":"m"},"SKYLARK200_VERGE+XXS":{"sh":1.6,"mh":0.8,"ah":0.3,"im":1.1111,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":29.0,"it":"m"},"SKYLARK200_VERGE-XS":{"sh":1.8,"mh":0.9,"ah":0.3,"im":1.1111,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK200_ROOF-XS":{"sh":3.0,"mh":1.5,"ah":0.3,"im":2.6667,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":62.0,"it":"m"},"SKYLARK200_ROOF-42-XS":{"sh":2.0,"mh":1.0,"ah":0.3,"im":2.6667,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":36.0,"it":"m"},"SKYLARK200_SKYLIGHT-XS":{"sh":4.0,"mh":2.0,"ah":0.7,"im":5.1111,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":83.0,"it":"m"},"SKYLARK200_VERGE+XS":{"sh":1.8,"mh":0.9,"ah":0.3,"im":1.1111,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":42.0,"it":"m"},"SKYLARK200_VERGE-S":{"sh":2.1,"mh":1.1,"ah":0.5,"im":1.3333,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":38.0,"it":"m"},"SKYLARK200_ROOF-S":{"sh":3.5,"mh":1.8,"ah":0.5,"im":2.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":73.0,"it":"m"},"SKYLARK200_ROOF-42-S":{"sh":2.5,"mh":1.3,"ah":0.5,"im":2.8889,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":46.0,"it":"m"},"SKYLARK200_SKYLIGHT-S":{"sh":4.0,"mh":2.0,"ah":0.8,"im":5.7778,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":94.0,"it":"m"},"SKYLARK200_VERGE+S":{"sh":2.1,"mh":1.1,"ah":0.5,"im":1.3333,"ir":5.1849,"fp":0.1,"fr":6.9132,"ms":38.0,"it":"m"},"SKYLARK200_TIES":{"sh":0.0,"mh":0.0,"ah":0.0,"im":0,"ir":0.0,"fp":0,"fr":0.0,"ms":0.0,"it":"m"}};

// ── Standard-Einstellungen (werden in localStorage gespeichert) ───────────────
window.SH_KALK = window.SH_KALK || {
    wood:   'osb',    // 'osb' | 'sph'
    insul:  'mw',     // 'mw' | 'hw' | 'pe'
    pWood:  23.04,    // legacy €/Platte (kept for compatibility)
    pWoodOsb: 23.04,  // €/Platte OSB
    pWoodSph: 29.50,  // €/Platte Sperrholz
    pInsMw:  6.34,    // €/m² Mineralwolle
    pInsHw:  7.40,    // €/m² Holzwolle
    pInsPe:  5.18,    // €/m² Polyester
    pI250:  6.34,     // legacy
    pI200:  5.18,     // legacy
    pNails: 6.91,     // €/Pack
    pMach:  83.36,    // €/Std. CNC
    pLabour:83.36,    // €/Std. Montage
    pKwh:   0.35,     // €/kWh Strom
    kwhPerMachHour: 12.0, // Ø kWh pro CNC-Maschinenstunde
    pVAT:   19,       // %
    // Letzte berechnete Werte (für Topbar-Sync)
    _gross: 0,
    _net:   0
};

window.SH_HERRMANN_PRICE_META = window.SH_HERRMANN_PRICE_META || {
    priceDate: '2026-04-25',
    editor: 'mh',
    source: 'Fallback HERRMANN Preise'
};
window.SH_HERRMANN_PRICE_VALUES = window.SH_HERRMANN_PRICE_VALUES || {
    wood:'osb', insul:'mw',
    pWoodOsb:23.04, pWoodSph:29.50,
    pInsMw:6.34, pInsHw:7.40, pInsPe:5.18,
    pNails:6.91, pMach:83.36, pKwh:0.35, kwhPerMachHour:12.0,
    pLabour:83.36, pVAT:19
};

function SH_KALK_parseHerrmannTxt(txt) {
    var values = {}, meta = {};
    String(txt || '').split(/\r?\n/).forEach(function(line) {
        line = line.replace(/^\s+|\s+$/g, '');
        if (!line || line.charAt(0) === '#') return;
        var p = line.indexOf('=');
        if (p < 0) return;
        var key = line.slice(0, p).replace(/^\s+|\s+$/g, '');
        var val = line.slice(p + 1).replace(/^\s+|\s+$/g, '');
        if (key === 'priceDate' || key === 'editor' || key === 'note') meta[key] = val;
        else values[key] = isNaN(Number(val)) || val === '' ? val : Number(val);
    });
    return { values: values, meta: meta };
}

function SH_KALK_parseHerrmannJson(txt) {
    var raw = JSON.parse(String(txt || '{}'));
    var values = raw.values || raw.prices || raw;
    var meta = raw.meta || {};
    return { values: values || {}, meta: meta || {} };
}

function SH_KALK_validateHerrmannPrices(values) {
    var required = ['pWoodOsb','pWoodSph','pInsMw','pInsHw','pInsPe','pNails','pMach','pKwh','kwhPerMachHour','pLabour','pVAT'];
    var errors = [];
    values = values || {};
    required.forEach(function(k) {
        var n = Number(values[k]);
        if (values[k] === undefined || values[k] === null || values[k] === '' || isNaN(n) || n < 0) {
            errors.push(k + ' fehlt oder ist keine gültige Zahl');
        }
    });
    if (values.wood && ['osb','sph'].indexOf(String(values.wood)) < 0) errors.push('wood muss osb oder sph sein');
    if (values.insul && ['mw','hw','pe'].indexOf(String(values.insul)) < 0) errors.push('insul muss mw, hw oder pe sein');
    return errors;
}

function SH_KALK_setHerrmannPrices(parsed, source) {
    parsed = parsed || {};
    var values = parsed.values || {};
    var meta = parsed.meta || {};
    var errors = SH_KALK_validateHerrmannPrices(values);
    if (errors.length) throw new Error(errors.join('; '));
    Object.keys(values).forEach(function(k) {
        window.SH_HERRMANN_PRICE_VALUES[k] = isNaN(Number(values[k])) || values[k] === '' ? values[k] : Number(values[k]);
    });
    Object.keys(meta).forEach(function(k) { window.SH_HERRMANN_PRICE_META[k] = meta[k]; });
    window.SH_HERRMANN_PRICE_META.source = source || window.SH_HERRMANN_PRICE_META.source || 'HERRMANN Preise';
}

function SH_KALK_applyHerrmannPrices(save) {
    var v = window.SH_HERRMANN_PRICE_VALUES || {};
    Object.keys(v).forEach(function(k) {
        if (k.charAt(0) !== '_') window.SH_KALK[k] = v[k];
    });
    window.SH_KALK.pWood = window.SH_KALK.wood === 'sph' ? window.SH_KALK.pWoodSph : window.SH_KALK.pWoodOsb;
    window.SH_KALK.pI250 = window.SH_KALK.pInsMw;
    window.SH_KALK.pI200 = window.SH_KALK.pInsPe;
    if (save) SH_KALK_saveSettings();
    return window.SH_KALK;
}

function SH_KALK_bodyLooksLikeHtml(txt) {
    var s = String(txt || '').replace(/^\uFEFF/, '').trim();
    return s.length > 0 && (s.charAt(0) === '<' || /^\s*<!DOCTYPE/i.test(s));
}

/** Basis für relative Pfade: launch.playcanvas.com/2492754?x → …/2492754/ (nicht Host-Root, sonst 400). Optional: window.SH_KALK_PRICE_BASE = 'https://…/' */
function SH_KALK_resolvePriceFetchUrl(relPath) {
    relPath = String(relPath || '').replace(/^\//, '');
    try {
        if (window.SH_KALK_PRICE_BASE) {
            return String(window.SH_KALK_PRICE_BASE).replace(/\/?$/, '/') + relPath;
        }
    } catch (e0) {}
    try {
        var loc = window.location;
        if (!loc || !loc.origin) return relPath;
        var path = String(loc.pathname || '');
        if (path.indexOf('/editor') >= 0) return relPath;
        if (!path || path === '/') return loc.origin + '/' + relPath;
        return loc.origin + path.replace(/\/?$/, '/') + relPath;
    } catch (e1) {
        return relPath;
    }
}

function SH_KALK_loadHerrmannPriceFile(cb) {
    if (window.__SH_HERRMANN_PRICE_LOAD_STARTED__) { if (cb) setTimeout(cb, 0); return; }
    window.__SH_HERRMANN_PRICE_LOAD_STARTED__ = true;
    if (!window.fetch) { if (cb) cb(false); return; }
    fetch(SH_KALK_resolvePriceFetchUrl('kalkulation/herrmann_preise.json'), { cache:'no-store' }).then(function(r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
    }).then(function(txt) {
        if (SH_KALK_bodyLooksLikeHtml(txt)) {
            throw new Error('SH_KALK_HTML_NOT_JSON');
        }
        SH_KALK_setHerrmannPrices(SH_KALK_parseHerrmannJson(txt), 'kalkulation/herrmann_preise.json');
        if (cb) cb(true);
    }).catch(function(jsonErr) {
        fetch(SH_KALK_resolvePriceFetchUrl('herrmann_kalkulationspreise.txt'), { cache:'no-store' }).then(function(r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.text();
        }).then(function(txt) {
            if (SH_KALK_bodyLooksLikeHtml(txt)) {
                throw new Error('SH_KALK_HTML_NOT_TXT');
            }
            SH_KALK_setHerrmannPrices(SH_KALK_parseHerrmannTxt(txt), 'herrmann_kalkulationspreise.txt');
            if (cb) cb(true);
        }).catch(function(err) {
            var jm = jsonErr && jsonErr.message ? String(jsonErr.message) : '';
            var em = err && err.message ? String(err.message) : '';
            if (jm === 'SH_KALK_HTML_NOT_JSON' || em === 'SH_KALK_HTML_NOT_TXT' ||
                jm.indexOf("Unexpected token '<'") >= 0) {
                console.info('[SH_KALK] Keine Firmenpreisdatei im Hosting (Antwort war HTML/kein JSON) — Standardpreise aus dem Skript bleiben aktiv. Optional: Ordner kalkulation/ mit herrmann_preise.json zum PlayCanvas-Build hinzufügen.');
            } else {
                console.warn('[SH_KALK] HERRMANN Preisdatei nicht geladen, Fallback aktiv:', jm || em || 'unbekannt');
            }
            if (cb) cb(false);
        });
    });
}

window.SH_KALK_applyHerrmannPrices = SH_KALK_applyHerrmannPrices;
window.SH_KALK_loadHerrmannPriceFile = SH_KALK_loadHerrmannPriceFile;
window.SH_KALK_getHerrmannMeta = function() { return window.SH_HERRMANN_PRICE_META || {}; };
window.SH_KALK_validateHerrmannPrices = SH_KALK_validateHerrmannPrices;

// Einstellungen laden
(function() {
    try {
        var s = localStorage.getItem('sh_kalk_settings');
        if (s) {
            var d = JSON.parse(s);
            Object.keys(d).forEach(function(k) { if (k[0] !== '_') window.SH_KALK[k] = d[k]; });
        }
        // Migration alter Felder auf neue Preisstruktur
        if (window.SH_KALK.pWoodOsb === undefined) window.SH_KALK.pWoodOsb = window.SH_KALK.pWood || 23.04;
        if (window.SH_KALK.pWoodSph === undefined) window.SH_KALK.pWoodSph = Math.max((window.SH_KALK.pWood || 23.04) * 1.28, 1);
        if (window.SH_KALK.pInsMw === undefined) window.SH_KALK.pInsMw = window.SH_KALK.pI250 || 6.34;
        if (window.SH_KALK.pInsHw === undefined) window.SH_KALK.pInsHw = (window.SH_KALK.pI250 || 6.34) * 1.15;
        if (window.SH_KALK.pInsPe === undefined) window.SH_KALK.pInsPe = window.SH_KALK.pI200 || 5.18;
        window.SH_KALK.pWood = window.SH_KALK.wood === 'sph' ? window.SH_KALK.pWoodSph : window.SH_KALK.pWoodOsb;
    } catch(e) {}
})();
SH_KALK_loadHerrmannPriceFile();

function SH_KALK_saveSettings() {
    try {
        var d = {};
        Object.keys(window.SH_KALK).forEach(function(k) { if (k[0] !== '_') d[k] = window.SH_KALK[k]; });
        localStorage.setItem('sh_kalk_settings', JSON.stringify(d));
    } catch(e) {}
}

// ── Hilfs­funktionen ────────────────────────────────────────────────────────
function _kFmt(v, dec) {
    var c = window.SHO_CURR || { sym:'€', rate:1.0 };
    return (v * c.rate).toFixed(dec !== undefined ? dec : 0).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '\u202f' + c.sym;
}
function _kFmtH(h) { return h.toFixed(1).replace('.',',') + '\u202fStd.'; }
function _kFmtN(n, dec) { return n.toFixed(dec !== undefined ? dec : 2).replace('.',','); }

function _kCalcBlock(name, qty) {
    var d = SH_KALK_DATA[name];
    if (!d) return null;
    var k = window.SH_KALK;
    var c = window.SHO_CURR || { rate: 1.0 };
    // Materialpreis
    var woodRate = k.wood === 'sph' ? (k.pWoodSph || k.pWood || 0) : (k.pWoodOsb || k.pWood || 0);
    var woodCost   = d.sh * woodRate;
    var insulKey = k.insul || d.it || 'mw';
    var insulRate = (insulKey === 'hw' || insulKey === 'h') ? (k.pInsHw || 0)
        : (insulKey === 'pe' || insulKey === 'p') ? (k.pInsPe || 0)
        : (k.pInsMw || 0);
    var insulCost  = d.im * insulRate;
    var fixCost    = d.fp * k.pNails;
    var mat        = woodCost + insulCost + fixCost;
    // Zeitkosten
    var mach       = d.mh * k.pMach;
    var energyKwh  = d.mh * (k.kwhPerMachHour || 0);
    var energyCost = energyKwh * (k.pKwh || 0);
    var asm        = d.ah * k.pLabour;
    var tot        = mat + mach + energyCost + asm;
    return { mat:mat, mach:mach, energyKwh:energyKwh, energyCost:energyCost, asm:asm, tot:tot,
             matQ:mat*qty, machQ:mach*qty, energyKwhQ:energyKwh*qty, energyCostQ:energyCost*qty, asmQ:asm*qty, totQ:tot*qty,
             mhQ:d.mh*qty, ahQ:d.ah*qty, shQ:d.sh*qty, msQ:d.ms*qty };
}

function SH_KALK_downloadJsonFile(data, filename) {
    try {
        var txt = JSON.stringify(data, null, 2);
        var b = new Blob([txt], { type:'application/json' });
        var u = URL.createObjectURL(b);
        var a = document.createElement('a');
        a.href = u;
        a.download = filename || 'herrmann_preise.json';
        document.body.appendChild(a);
        a.click();
        setTimeout(function(){ URL.revokeObjectURL(u); a.remove(); }, 1000);
        return true;
    } catch(e) { return false; }
}

function SH_KALK_collectPriceEditorData() {
    var ids = {
        pWoodOsb:'sh-ks-pwood-osb', pWoodSph:'sh-ks-pwood-sph',
        pInsMw:'sh-ks-pins-mw', pInsHw:'sh-ks-pins-hw', pInsPe:'sh-ks-pins-pe',
        pNails:'sh-ks-pnails', pMach:'sh-ks-pmach', pKwh:'sh-ks-pkwh',
        kwhPerMachHour:'sh-ks-kwhmh', pLabour:'sh-ks-plabour', pVAT:'sh-ks-pvat'
    };
    var values = {
        wood: window.SH_KALK.wood || 'osb',
        insul: window.SH_KALK.insul || 'mw'
    };
    Object.keys(ids).forEach(function(k) {
        var el = document.getElementById(ids[k]);
        values[k] = el ? Number(el.value) : Number(window.SH_KALK[k]);
    });
    return {
        meta: {
            priceDate: new Date().toISOString().slice(0,10),
            editor: (document.getElementById('sh-price-editor-name') || {}).value || (window.SH_HERRMANN_PRICE_META && window.SH_HERRMANN_PRICE_META.editor) || 'mh',
            note: (document.getElementById('sh-price-editor-note') || {}).value || 'Kalkulatorische Firmenpreise HERRMANN SARL fuer verbindliche Bestellanfragen',
            version: 1
        },
        values: values
    };
}

// ── CSS ─────────────────────────────────────────────────────────────────────
function SH_KALK_injectCSS() {
    if (document.getElementById('sh-kalk-style')) return;
    var s = document.createElement('style');
    s.id = 'sh-kalk-style';
    s.textContent = [
        // === OVERLAY ===
        '#sh-kalk-overlay{position:fixed;inset:0;z-index:30000;display:flex;flex-direction:column;',
        '  background:#eef2ef;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;',
        '  font-size:13px;color:#1a1a2e;}',
        // === HEADER ===
        '#sh-kalk-header{background:linear-gradient(135deg,#18361a 0%,#25542a 100%);',
        '  color:#fff;padding:12px 20px;display:flex;align-items:center;gap:12px;',
        '  box-shadow:0 2px 12px rgba(0,0,0,0.3);flex-shrink:0;}',
        '#sh-kalk-header h1{font-size:1.05rem;font-weight:800;margin:0;}',
        '#sh-kalk-header .sub{font-size:0.72rem;opacity:0.65;margin-top:1px;}',
        '#sh-kalk-hbtns{margin-left:auto;display:flex;gap:8px;align-items:center;}',
        '.sh-kalk-hbtn{background:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.3);',
        '  color:#fff;border-radius:8px;padding:7px 14px;font-size:0.8rem;font-weight:700;',
        '  cursor:pointer;transition:0.15s;display:flex;align-items:center;gap:6px;}',
        '.sh-kalk-hbtn:hover{background:rgba(255,255,255,0.28);}',
        '.sh-kalk-hbtn.accent{background:#fff;color:#2C5F2E;}',
        '.sh-kalk-hbtn.accent:hover{background:#f0f8f0;}',
        // === BODY SCROLL ===
        '#sh-kalk-body{flex:1;overflow-y:auto;padding:0;}',
        // === SETTINGS ===
        '#sh-kalk-settings{background:#f8faf8;border-bottom:2px solid #1f4f27;padding:12px 20px;}',
        '.sh-ks-grid{display:grid;grid-template-columns:1.2fr 1.2fr 1fr 1.1fr;gap:10px;}',
        '.sh-ks-section{background:linear-gradient(180deg,#fbfdfc 0%,#f4f8f5 100%);border-radius:12px;padding:12px 14px;',
        '  border:1px solid #dbe9de;min-width:180px;}',
        '.sh-ks-title{font-size:0.68rem;font-weight:700;color:#2C5F2E;',
        '  text-transform:uppercase;letter-spacing:0.5px;margin-bottom:8px;}',
        '.sh-ks-row{display:flex;align-items:center;gap:6px;margin-bottom:6px;}',
        '.sh-ks-row:last-child{margin-bottom:0;}',
        '.sh-ks-label{font-size:0.72rem;color:#555;flex:1;}',
        '.sh-ks-inp{width:86px;padding:4px 7px;border:1.5px solid #ccd;border-radius:6px;',
        '  font-size:0.85rem;font-weight:700;color:#1565c0;text-align:right;outline:none;',
        '  background:#fff;}',
        '.sh-ks-inp:focus{border-color:#2C5F2E;background:#f0f8f0;}',
        '.sh-ks-unit{font-size:0.68rem;color:#aaa;width:42px;}',
        '.sh-tog-group{display:flex;gap:5px;margin-bottom:8px;flex-wrap:wrap;}',
        '.sh-tog{padding:4px 11px;border-radius:16px;border:1.5px solid #ccd;',
        '  background:#fff;font-size:0.75rem;font-weight:600;cursor:pointer;color:#666;transition:0.15s;}',
        '.sh-tog.on{background:#2C5F2E;color:#fff;border-color:#2C5F2E;}',
        '.sh-tog:hover:not(.on){border-color:#2C5F2E;color:#2C5F2E;}',
        '.sh-wood-row{display:grid;grid-template-columns:auto 1fr auto auto;gap:6px;align-items:center;margin-bottom:6px;}',
        '.sh-wood-ball{width:22px;height:22px;border-radius:50%;border:1px solid rgba(0,0,0,0.12);background-size:cover;background-position:center;',
        ' box-shadow:inset -4px -4px 7px rgba(0,0,0,0.2),inset 4px 4px 7px rgba(255,255,255,0.35),0 2px 5px rgba(0,0,0,0.15);}',
        '.sh-wood-ball.osb{background-image:radial-gradient(circle at 28% 28%,rgba(255,255,255,0.35),rgba(255,255,255,0) 35%),linear-gradient(135deg,#c58c45,#a36a2f 60%,#cf9950);}',
        '.sh-wood-ball.sph{background-image:radial-gradient(circle at 28% 28%,rgba(255,255,255,0.35),rgba(255,255,255,0) 35%),linear-gradient(135deg,#d8ad66,#bd8c46 60%,#e0b96f);}',
        '.sh-ins-row{display:flex;align-items:center;gap:6px;margin-bottom:6px;}',
        '.sh-ins-row:last-child{margin-bottom:0;}',
        // === SUMMARY BAR ===
        '#sh-kalk-sum{background:#1a3d1f;color:#fff;padding:7px 20px;',
        '  display:flex;gap:0;flex-wrap:wrap;align-items:center;',
        '  position:sticky;top:0;z-index:10;box-shadow:0 2px 10px rgba(0,0,0,0.3);flex-shrink:0;}',
        '.sh-sum-item{padding:4px 12px;border-right:1px solid rgba(255,255,255,0.12);min-width:96px;}',
        '.sh-sum-item:first-child{padding-left:0;}',
        '.sh-sum-lbl{font-size:0.6rem;opacity:0.5;text-transform:uppercase;letter-spacing:0.4px;}',
        '.sh-sum-val{font-size:0.9rem;font-weight:700;margin-top:1px;color:#fff;}',
        '.sh-sum-val.g{color:#a5d6a7;}.sh-sum-val.o{color:#ffcc80;}.sh-sum-val.accent{color:#a5d6a7;font-size:1.0rem;}',
        '.sh-sum-acts{margin-left:auto;display:flex;gap:6px;}',
        '.sh-sum-reset{background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.3);',
        '  color:#fff;padding:4px 12px;border-radius:14px;font-size:0.72rem;cursor:pointer;}',
        '.sh-sum-reset:hover{background:rgba(255,255,255,0.22);}',
        // === FILTER ===
        '#sh-kalk-filter{background:#f9fbf9;padding:8px 20px;',
        '  display:flex;gap:8px;flex-wrap:wrap;align-items:center;',
        '  border-bottom:1px solid #E8EAF0;flex-shrink:0;}',
        '#sh-kalk-price-note{padding:7px 20px;background:#fff7ed;border-bottom:1px solid #fed7aa;color:#7c2d12;font-size:0.72rem;font-weight:650;flex-shrink:0;}',
        '#sh-price-admin{padding:12px 20px;background:#f8fafc;border-bottom:1px solid #cbd5e1;flex-shrink:0;}',
        '.sh-price-admin-head{display:flex;flex-direction:column;gap:2px;margin-bottom:9px;color:#0f172a;}',
        '.sh-price-admin-head span{font-size:0.72rem;color:#64748b;}',
        '.sh-price-admin-grid{display:grid;grid-template-columns:170px 1fr auto auto;gap:8px;align-items:end;}',
        '.sh-price-admin-grid label{display:flex;flex-direction:column;gap:3px;font-size:0.68rem;font-weight:750;color:#475569;}',
        '.sh-price-admin-grid input{height:32px;border:1px solid #cbd5e1;border-radius:8px;padding:0 9px;font-size:0.8rem;}',
        '.sh-price-admin-grid button{height:34px;border-radius:9px;border:1px solid rgba(44,95,46,0.24);background:#fff;color:#24552A;font-weight:850;cursor:pointer;padding:0 12px;}',
        '.sh-price-admin-grid button:last-child{background:#2C5F2E;color:#fff;}',
        '#sh-price-admin-status{margin:9px 0 0;padding:8px;border-radius:8px;background:#0f172a;color:#dcfce7;font-size:0.72rem;white-space:pre-wrap;max-height:110px;overflow:auto;}',
        '@media (max-width:900px){.sh-price-admin-grid{grid-template-columns:1fr 1fr;}.sh-price-admin-grid label:nth-child(2){grid-column:1 / span 2;}}',
        '#sh-kalk-search{flex:0 0 10cm;max-width:10cm;min-width:10cm;position:relative;}',
        '#sh-kalk-search input{width:100%;padding:6px 8px 6px 28px;',
        '  border:1.5px solid #ddd;border-radius:7px;font-size:0.8rem;outline:none;}',
        '#sh-kalk-search input:focus{border-color:#2C5F2E;}',
        '#sh-kalk-search::before{content:"🔍";position:absolute;left:7px;top:50%;',
        '  transform:translateY(-50%);font-size:0.7rem;}',
        '.sh-kalk-sel{padding:6px 9px;border:1.5px solid #ddd;border-radius:7px;',
        '  font-size:0.79rem;background:#fff;cursor:pointer;outline:none;}',
        '.sh-kalk-sel:focus{border-color:#2C5F2E;}',
        '.sh-kalk-cnt{margin-left:auto;background:#F0F7F0;padding:4px 11px;',
        '  border-radius:14px;font-size:0.72rem;color:#2C5F2E;font-weight:600;}',
        // === TABLE ===
        '#sh-kalk-table-wrap{padding:14px 20px;overflow-x:auto;flex-shrink:0;}',
        '#sh-kalk-table-wrap table{width:100%;border-collapse:separate;border-spacing:0;',
        '  background:#fff;border-radius:10px;overflow:hidden;',
        '  box-shadow:0 2px 10px rgba(0,0,0,0.06);}',
        '#sh-kalk-table-wrap thead tr{background:#214b27;color:#fff;}',
        '#sh-kalk-table-wrap th{padding:8px 9px;text-align:left;font-weight:600;',
        '  font-size:0.65rem;letter-spacing:0.4px;text-transform:uppercase;',
        '  white-space:nowrap;cursor:pointer;user-select:none;}',
        '#sh-kalk-table-wrap th:hover{background:#2a5d31;}',
        '#sh-kalk-table-wrap th.nosort{cursor:default;}',
        '#sh-kalk-table-wrap th.nosort:hover{background:#1D3B1E;}',
        '#sh-kalk-table-wrap tbody tr:nth-child(even){background:#F8FBF8;}',
        '#sh-kalk-table-wrap tbody tr:hover{background:#F0FAF0;}',
        '#sh-kalk-table-wrap td{padding:6px 9px;border-bottom:1px solid #f0f0f0;',
        '  vertical-align:middle;}',
        '.sh-qty-inp{width:52px;padding:3px 5px;border:1.5px solid #ddd;border-radius:5px;',
        '  font-size:0.85rem;font-weight:700;text-align:center;color:#1a1a2e;outline:none;}',
        '.sh-qty-inp:focus{border-color:#2C5F2E;}',
        '.sh-qty-inp.active{background:#F0FAF0;border-color:#2C5F2E;}',
        '.sh-name-cell{font-family:"Courier New",monospace;font-size:0.7rem;font-weight:600;}',
        '.sh-pos-cell{text-align:right;font-weight:700;color:#2C5F2E;white-space:nowrap;}',
        '.sh-num{text-align:right;white-space:nowrap;}',
        '.sh-kalk-badge{display:inline-block;padding:1px 6px;border-radius:8px;',
        '  font-size:0.63rem;font-weight:600;}',
        '.sh-b250{background:#e3f0ff;color:#1565c0;}',
        '.sh-b200{background:#E8F5E9;color:#2e7d32;}',
        '.sh-b150{background:#FFF3E0;color:#E65100;}',
        '@media (max-width:1200px){.sh-ks-grid{grid-template-columns:1fr 1fr;}}',
        '@media (max-width:760px){.sh-ks-grid{grid-template-columns:1fr;}}',
        // === PRINT ===
        '@media print{',
        '  #sh-kalk-header .sh-kalk-hbtn{display:none!important;}',
        '  #sh-kalk-sum .sh-sum-acts{display:none!important;}',
        '  #sh-kalk-filter{display:none!important;}',
        '  #sh-kalk-overlay{position:static!important;}',
        '  #sh-kalk-body{overflow:visible!important;}',
        '  body > *:not(#sh-kalk-overlay){display:none!important;}',
        '}'
    ].join('\n');
    document.head.appendChild(s);
}

// ── Hauptfunktion: Modal öffnen ──────────────────────────────────────────────
window.SH_showKalkulation = function(qtyMap) {
    SH_KALK_injectCSS();
    var old = document.getElementById('sh-kalk-overlay');
    if (old) old.parentNode.removeChild(old);

    // qtyMap: { 'SKYLARK250_WALL-M': 12, ... }
    var qty = {};
    if (qtyMap) {
        Object.keys(qtyMap).forEach(function(k) {
            if (SH_KALK_DATA[k]) qty[k] = qtyMap[k];
        });
    }

    var k = window.SH_KALK;
    var allKeys = Object.keys(SH_KALK_DATA);
    var visible = allKeys.slice(); // aktuell angezeigte Blöcke
    var sortCol = -1, sortDir = 1;

    var ov = document.createElement('div');
    ov.id = 'sh-kalk-overlay';

    // ── Header
    var series = (window.SHK && window.SHK._sys) ? window.SHK._sys : '250';
    ov.innerHTML = [
        '<div id="sh-kalk-header">',
        '  <div>🏠</div>',
        '  <div><h1>WikiHouse Skylark — Kalkulation</h1>',
        '    <div class="sub">Materialwahl · Stundensätze · Stückzahlen · Preisberechnung</div></div>',
        '  <div id="sh-kalk-hbtns">',
        '    <button class="sh-kalk-hbtn" id="sh-kalk-herrmann-btn">🏷 HERRMANN Preise übernehmen</button>',
        '    <button class="sh-kalk-hbtn" id="sh-kalk-price-admin-btn">⚙ Preispflege</button>',
        '    <button class="sh-kalk-hbtn" id="sh-kalk-print-btn">🖨 Drucken / PDF</button>',
        '    <button class="sh-kalk-hbtn accent" id="sh-kalk-close-btn">✕ Schließen</button>',
        '  </div>',
        '</div>',

        // ── Einstellungen
        '<div id="sh-kalk-body">',
        '<div id="sh-kalk-settings">',
        '  <div class="sh-ks-grid">',
        // Holz
        '    <div class="sh-ks-section">',
        '      <div class="sh-ks-title">🪵 Holzwerkstoff</div>',
        '      <div class="sh-tog-group">',
        '        <button class="sh-tog'+(k.wood==='osb'?' on':'')+'" data-wood="osb">OSB</button>',
        '        <button class="sh-tog'+(k.wood==='sph'?' on':'')+'" data-wood="sph">Sperrholz</button>',
        '      </div>',
        '      <div class="sh-wood-row"><span class="sh-wood-ball osb"></span><span class="sh-ks-label">OSB (Platte)</span>',
        '        <input class="sh-ks-inp" id="sh-ks-pwood-osb" type="number" value="'+(k.pWoodOsb||k.pWood)+'" step="0.01" min="0">',
        '        <span class="sh-ks-unit">€/Pl.</span></div>',
        '      <div class="sh-wood-row"><span class="sh-wood-ball sph"></span><span class="sh-ks-label">Sperrholz (Platte)</span>',
        '        <input class="sh-ks-inp" id="sh-ks-pwood-sph" type="number" value="'+(k.pWoodSph||k.pWood)+'" step="0.01" min="0">',
        '        <span class="sh-ks-unit">€/Pl.</span></div>',
        '      <div class="sh-ks-row"><span class="sh-ks-label" id="sh-ks-wood-lbl">'+(k.wood==='osb'?'Aktiv: OSB':'Aktiv: Sperrholz')+'</span></div>',
        '    </div>',
        // Dämmung
        '    <div class="sh-ks-section">',
        '      <div class="sh-ks-title">🧊 Dämmung</div>',
        '      <div class="sh-tog-group">',
        '        <button class="sh-tog'+(k.insul==='mw'?' on':'')+'" data-insul="mw">Mineralwolle</button>',
        '        <button class="sh-tog'+(k.insul==='hw'?' on':'')+'" data-insul="hw">Holzwolle</button>',
        '        <button class="sh-tog'+(k.insul==='pe'?' on':'')+'" data-insul="pe">Polyester</button>',
        '      </div>',
        '      <div class="sh-ins-row"><span class="sh-ks-label">Mineralwolle</span>',
        '        <input class="sh-ks-inp" id="sh-ks-pins-mw" type="number" value="'+(k.pInsMw||k.pI250)+'" step="0.01" min="0">',
        '        <span class="sh-ks-unit">€/m²</span></div>',
        '      <div class="sh-ins-row"><span class="sh-ks-label">Holzwolle</span>',
        '        <input class="sh-ks-inp" id="sh-ks-pins-hw" type="number" value="'+(k.pInsHw||k.pI250)+'" step="0.01" min="0">',
        '        <span class="sh-ks-unit">€/m²</span></div>',
        '      <div class="sh-ins-row"><span class="sh-ks-label">Polyester</span>',
        '        <input class="sh-ks-inp" id="sh-ks-pins-pe" type="number" value="'+(k.pInsPe||k.pI200)+'" step="0.01" min="0">',
        '        <span class="sh-ks-unit">€/m²</span></div>',
        '    </div>',
        // Befestigung
        '    <div class="sh-ks-section">',
        '      <div class="sh-ks-title">🔩 Befestigung</div>',
        '      <div class="sh-ks-row"><span class="sh-ks-label">Nägel / Schrauben</span>',
        '        <input class="sh-ks-inp" id="sh-ks-pnails" type="number" value="'+k.pNails+'" step="0.01" min="0">',
        '        <span class="sh-ks-unit">€/Pack</span></div>',
        '    </div>',
        // Stundensätze
        '    <div class="sh-ks-section">',
        '      <div class="sh-ks-title">👷 Stundensätze & MwSt.</div>',
        '      <div class="sh-ks-row"><span class="sh-ks-label">CNC-Maschine</span>',
        '        <input class="sh-ks-inp" id="sh-ks-pmach" type="number" value="'+k.pMach+'" step="0.01" min="0">',
        '        <span class="sh-ks-unit">€/Std.</span></div>',
        '      <div class="sh-ks-row"><span class="sh-ks-label">Strompreis</span>',
        '        <input class="sh-ks-inp" id="sh-ks-pkwh" type="number" value="'+(k.pKwh||0.35)+'" step="0.01" min="0">',
        '        <span class="sh-ks-unit">€/kWh</span></div>',
        '      <div class="sh-ks-row"><span class="sh-ks-label">kWh / Masch.-Std.</span>',
        '        <input class="sh-ks-inp" id="sh-ks-kwhmh" type="number" value="'+(k.kwhPerMachHour||12.0)+'" step="0.1" min="0">',
        '        <span class="sh-ks-unit">kWh</span></div>',
        '      <div class="sh-ks-row"><span class="sh-ks-label">Montage</span>',
        '        <input class="sh-ks-inp" id="sh-ks-plabour" type="number" value="'+k.pLabour+'" step="0.01" min="0">',
        '        <span class="sh-ks-unit">€/Std.</span></div>',
        '      <div class="sh-ks-row"><span class="sh-ks-label">MwSt.</span>',
        '        <input class="sh-ks-inp" id="sh-ks-pvat" type="number" value="'+k.pVAT+'" step="0.5" min="0">',
        '        <span class="sh-ks-unit">%</span></div>',
        '    </div>',
        '  </div>',
        '</div>',

        // ── Summary
        '<div id="sh-kalk-sum">',
        '  <div class="sh-sum-item"><div class="sh-sum-lbl">Positionen</div><div class="sh-sum-val" id="sh-s-pos">0</div></div>',
        '  <div class="sh-sum-item"><div class="sh-sum-lbl">Stück gesamt</div><div class="sh-sum-val" id="sh-s-stk">0</div></div>',
        '  <div class="sh-sum-item"><div class="sh-sum-lbl">kg Gesamtgewicht</div><div class="sh-sum-val" id="sh-s-kg">0 kg</div></div>',
        '  <div class="sh-sum-item"><div class="sh-sum-lbl">Material</div><div class="sh-sum-val" id="sh-s-mat">—</div></div>',
        '  <div class="sh-sum-item"><div class="sh-sum-lbl">Masch.-Zeit</div><div class="sh-sum-val o" id="sh-s-mh">—</div></div>',
        '  <div class="sh-sum-item"><div class="sh-sum-lbl">Masch.-Kosten</div><div class="sh-sum-val o" id="sh-s-mc">—</div></div>',
        '  <div class="sh-sum-item"><div class="sh-sum-lbl">Stromverbrauch</div><div class="sh-sum-val o" id="sh-s-ekwh">—</div></div>',
        '  <div class="sh-sum-item"><div class="sh-sum-lbl">Stromkosten</div><div class="sh-sum-val o" id="sh-s-ec">—</div></div>',
        '  <div class="sh-sum-item"><div class="sh-sum-lbl">Mont.-Zeit</div><div class="sh-sum-val g" id="sh-s-ah">—</div></div>',
        '  <div class="sh-sum-item"><div class="sh-sum-lbl">Mont.-Kosten</div><div class="sh-sum-val g" id="sh-s-ac">—</div></div>',
        '  <div class="sh-sum-item"><div class="sh-sum-lbl">Netto</div><div class="sh-sum-val" id="sh-s-net">—</div></div>',
        '  <div class="sh-sum-item"><div class="sh-sum-lbl">⭐ Brutto</div><div class="sh-sum-val accent" id="sh-s-gross">—</div></div>',
        '  <div class="sh-sum-acts">',
        '    <button class="sh-sum-reset" id="sh-kalk-reset-btn">↺ Zurücksetzen</button>',
        '    <button class="sh-sum-reset" id="sh-kalk-save-btn" style="background:rgba(165,214,167,0.2);border-color:rgba(165,214,167,0.5);">💾 Einstellungen speichern</button>',
        '  </div>',
        '</div>',

        // ── Filter
        '<div id="sh-kalk-price-note">Kundenwerte können frei geändert werden. Für Bestellanfrage und HERRMANN-PDF werden automatisch die kalkulatorischen Firmenpreise HERRMANN SARL verwendet.</div>',
        '<div id="sh-price-admin" style="display:none;">',
        '  <div class="sh-price-admin-head"><strong>HERRMANN Preispflege</strong><span>Pflege hier die Firmenpreise, prüfe sie und lade eine saubere JSON-Datei für <code>kalkulation/herrmann_preise.json</code> herunter.</span></div>',
        '  <div class="sh-price-admin-grid">',
        '    <label>Bearbeiter-Kürzel <input id="sh-price-editor-name" value="'+((window.SH_HERRMANN_PRICE_META&&window.SH_HERRMANN_PRICE_META.editor)||'mh')+'"></label>',
        '    <label>Notiz <input id="sh-price-editor-note" value="'+((window.SH_HERRMANN_PRICE_META&&window.SH_HERRMANN_PRICE_META.note)||'Kalkulatorische Firmenpreise HERRMANN SARL fuer verbindliche Bestellanfragen')+'"></label>',
        '    <button id="sh-price-check-btn">✓ Preise prüfen</button>',
        '    <button id="sh-price-export-btn">JSON herunterladen</button>',
        '  </div>',
        '  <pre id="sh-price-admin-status">Bereit.</pre>',
        '</div>',
        '<div id="sh-kalk-filter">',
        '  <div id="sh-kalk-search"><input type="text" id="sh-ks-search" placeholder="Bauteil suchen …"></div>',
        '  <select class="sh-kalk-sel" id="sh-ks-fseries">',
        '    <option value="">Alle Serien</option>',
        '    <option value="250">Skylark 250</option>',
        '    <option value="200">Skylark 200</option>',
        '    <option value="150">Skylark 150</option>',
        '  </select>',
        '  <select class="sh-kalk-sel" id="sh-ks-ftype">',
        '    <option value="">Alle Typen</option>',
        '    <option value="Wall">Wände</option>',
        '    <option value="Floor">Böden</option>',
        '    <option value="Roof">Dach</option>',
        '    <option value="Stair">Treppe</option>',
        '    <option value="Windows and doorways">Fenster & Türen</option>',
        '    <option value="Other">Sonstiges</option>',
        '  </select>',
        '  <label style="display:flex;align-items:center;gap:5px;font-size:0.77rem;color:#555;cursor:pointer">',
        '    <input type="checkbox" id="sh-ks-fsel"> Nur im Haus</label>',
        '  <div class="sh-kalk-cnt" id="sh-kalk-cnt"><b>208</b> Bauteile</div>',
        '</div>',

        // ── Tabelle
        '<div id="sh-kalk-table-wrap">',
        '<table id="sh-kalk-table">',
        '<thead><tr>',
        '  <th class="nosort" style="width:60px">Stück</th>',
        '  <th id="sh-kth-name">Bezeichnung</th>',
        '  <th id="sh-kth-ser">Serie</th>',
        '  <th id="sh-kth-typ">Typ</th>',
        '  <th class="nosort">Beschreibung</th>',
        '  <th id="sh-kth-ms" class="sh-num">kg</th>',
        '  <th id="sh-kth-sh" class="sh-num">Platten</th>',
        '  <th id="sh-kth-im" class="sh-num">Dämmung m²</th>',
        '  <th id="sh-kth-mh" class="sh-num">Masch. Std</th>',
        '  <th id="sh-kth-ekwh" class="sh-num">Strom kWh</th>',
        '  <th id="sh-kth-ah" class="sh-num">Mont. Std</th>',
        '  <th id="sh-kth-mat" class="sh-num">Material €</th>',
        '  <th id="sh-kth-mc" class="sh-num">Maschine €</th>',
        '  <th id="sh-kth-ec" class="sh-num">Strom €</th>',
        '  <th id="sh-kth-ac" class="sh-num">Montage €</th>',
        '  <th id="sh-kth-tot" class="sh-num">Ges./St. €</th>',
        '  <th class="nosort sh-num">Position €</th>',
        '</tr></thead>',
        '<tbody id="sh-kalk-tbody"></tbody>',
        '</table>',
        '</div>',

        '</div>' // end body
    ].join('');

    document.body.appendChild(ov);

    // Typ-Labels für DB-lookup
    var typeDE = {
        'Wall':'Wand','Floor':'Boden','Roof':'Dach','Stair':'Treppe',
        'Windows and doorways':'Fenster/Tür','Other':'Sonstiges'
    };

    // Blockinformationen aus SHO_BLOCKS (für Serie/Typ)
    function getBlockInfo(name) {
        var bk = window.SHO_BLOCKS && window.SHO_BLOCKS[name];
        return bk || { series:'', type:'', size:'', desc:'' };
    }

    // Reihe rendern
    function renderRows(keys) {
        var tbody = document.getElementById('sh-kalk-tbody');
        if (!tbody) return;
        var rows = [];
        keys.forEach(function(name) {
            var bi = getBlockInfo(name);
            var d  = SH_KALK_DATA[name];
            if (!d) return;
            var q = qty[name] || 0;
            var c = _kCalcBlock(name, q);
            if (!c) return;
            var ser = name.indexOf('SKYLARK250') === 0 ? '250' : name.indexOf('SKYLARK200') === 0 ? '200' : '150';
            var badgeCls = ser === '250' ? 'sh-b250' : ser === '200' ? 'sh-b200' : 'sh-b150';
            var sid = 'shpos_' + name.replace(/[^a-zA-Z0-9]/g,'_');
            rows.push([
                '<tr>',
                '<td><input class="sh-qty-inp'+(q>0?' active':'')+'" type="number" min="0" step="1" value="'+(q||'')+'" data-name="'+name+'" id="shqi_'+name.replace(/[^a-zA-Z0-9]/g,'_')+'"></td>',
                '<td class="sh-name-cell">'+name.replace(/^SKYLARK\d+_/,'')+'</td>',
                '<td><span class="sh-kalk-badge '+badgeCls+'">'+ser+'</span></td>',
                '<td style="font-size:0.7rem;color:#555;">'+(typeDE[bi.type]||bi.type||'')+'</td>',
                '<td style="font-size:0.68rem;color:#888;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">'+(bi.desc||'')+'</td>',
                '<td class="sh-num" style="font-size:0.72rem;color:#666;">'+_kFmtN(d.ms,0)+'</td>',
                '<td class="sh-num" style="font-size:0.72rem;color:#666;">'+_kFmtN(d.sh)+'</td>',
                '<td class="sh-num" style="font-size:0.72rem;color:#666;">'+_kFmtN(d.im)+'</td>',
                '<td class="sh-num" style="font-size:0.72rem;color:#e65100;">'+_kFmtN(d.mh)+'</td>',
                '<td class="sh-num" style="font-size:0.72rem;color:#e65100;">'+_kFmtN(c.energyKwh)+'</td>',
                '<td class="sh-num" style="font-size:0.72rem;color:#2e7d32;">'+_kFmtN(d.ah)+'</td>',
                '<td class="sh-num" style="font-size:0.72rem;">'+_kFmtN(c.mat)+'</td>',
                '<td class="sh-num" style="font-size:0.72rem;color:#e65100;">'+_kFmtN(c.mach)+'</td>',
                '<td class="sh-num" style="font-size:0.72rem;color:#e65100;">'+_kFmtN(c.energyCost)+'</td>',
                '<td class="sh-num" style="font-size:0.72rem;color:#2e7d32;">'+_kFmtN(c.asm)+'</td>',
                '<td class="sh-num" style="font-size:0.72rem;font-weight:700;">'+_kFmtN(c.tot)+'</td>',
                '<td class="sh-pos-cell" id="'+sid+'">'+(q>0?_kFmtN(c.totQ):'—')+'</td>',
                '</tr>'
            ].join(''));
        });
        tbody.innerHTML = rows.join('') || '<tr><td colspan="17" style="text-align:center;padding:30px;color:#aaa;">Keine Bauteile gefunden</td></tr>';

        // Qty-Inputs binden
        tbody.querySelectorAll('.sh-qty-inp').forEach(function(inp) {
            inp.addEventListener('change', function() {
                var name = inp.getAttribute('data-name');
                var v = parseInt(inp.value, 10) || 0;
                if (v > 0) { qty[name] = v; inp.classList.add('active'); }
                else { delete qty[name]; inp.classList.remove('active'); inp.value = ''; }
                var c2 = _kCalcBlock(name, qty[name] || 0);
                var sid = 'shpos_' + name.replace(/[^a-zA-Z0-9]/g,'_');
                var cell = document.getElementById(sid);
                if (cell && c2) cell.textContent = qty[name] > 0 ? _kFmtN(c2.totQ) : '—';
                recalcSummary();
            });
        });

        // Zähler
        var cnt = document.getElementById('sh-kalk-cnt');
        if (cnt) cnt.innerHTML = '<b>'+keys.length+'</b> Bauteile';
    }

    function recalcSummary() {
        var pos=0,stk=0,kg=0,mat=0,mh=0,mc=0,ekwh=0,ec=0,ah=0,ac=0,net=0;
        var vat = (window.SH_KALK.pVAT||19) / 100;
        Object.keys(qty).forEach(function(name) {
            var q = qty[name] || 0; if (!q) return;
            var c = _kCalcBlock(name, q);
            if (!c) return;
            pos++; stk+=q; kg+=c.msQ; mat+=c.matQ; mh+=c.mhQ; mc+=c.machQ; ekwh+=c.energyKwhQ; ec+=c.energyCostQ; ah+=c.ahQ; ac+=c.asmQ; net+=c.totQ;
        });
        var gross = net * (1 + vat);
        document.getElementById('sh-s-pos').textContent = pos;
        document.getElementById('sh-s-stk').textContent = stk;
        document.getElementById('sh-s-kg').textContent = _kFmtN(kg,0) + ' kg';
        document.getElementById('sh-s-mat').textContent = _kFmt(mat);
        document.getElementById('sh-s-mh').textContent  = _kFmtH(mh);
        document.getElementById('sh-s-mc').textContent  = _kFmt(mc);
        document.getElementById('sh-s-ekwh').textContent = _kFmtN(ekwh,1) + ' kWh';
        document.getElementById('sh-s-ec').textContent   = _kFmt(ec);
        document.getElementById('sh-s-ah').textContent  = _kFmtH(ah);
        document.getElementById('sh-s-ac').textContent  = _kFmt(ac);
        document.getElementById('sh-s-net').textContent = _kFmt(net);
        document.getElementById('sh-s-gross').textContent = _kFmt(gross);
        // Topbar-Sync
        window.SH_KALK._gross = gross;
        window.SH_KALK._net   = net;
        var priceEl = document.getElementById('sho-price');
        if (priceEl && gross > 0) {
            var c2 = window.SHO_CURR || { sym:'€', rate:1.0 };
            var val = Math.round(gross * c2.rate / 1000);
            priceEl.innerHTML = val + ' Tsd.<span>\u202f' + c2.sym + '</span>';
        }
    }

    // Filter
    function applyFilter() {
        var q = (document.getElementById('sh-ks-search').value || '').toLowerCase();
        var fSer = document.getElementById('sh-ks-fseries').value;
        var fTyp = document.getElementById('sh-ks-ftype').value;
        var onlySel = document.getElementById('sh-ks-fsel').checked;
        visible = allKeys.filter(function(name) {
            if (q && name.toLowerCase().indexOf(q) === -1) return false;
            if (fSer) {
                var ser = name.indexOf('SKYLARK' + fSer) === 0;
                if (!ser) return false;
            }
            if (fTyp) {
                var bi = getBlockInfo(name);
                if (bi.type !== fTyp) return false;
            }
            if (onlySel && !(qty[name] > 0)) return false;
            return true;
        });
        renderRows(visible);
    }

    document.getElementById('sh-ks-search').addEventListener('input', applyFilter);
    document.getElementById('sh-ks-fseries').addEventListener('change', applyFilter);
    document.getElementById('sh-ks-ftype').addEventListener('change', applyFilter);
    document.getElementById('sh-ks-fsel').addEventListener('change', applyFilter);

    // Einstellungs-Inputs
    function readSettings() {
        var k2 = window.SH_KALK;
        k2.pWoodOsb = parseFloat(document.getElementById('sh-ks-pwood-osb').value) || k2.pWoodOsb;
        k2.pWoodSph = parseFloat(document.getElementById('sh-ks-pwood-sph').value) || k2.pWoodSph;
        k2.pInsMw   = parseFloat(document.getElementById('sh-ks-pins-mw').value) || k2.pInsMw;
        k2.pInsHw   = parseFloat(document.getElementById('sh-ks-pins-hw').value) || k2.pInsHw;
        k2.pInsPe   = parseFloat(document.getElementById('sh-ks-pins-pe').value) || k2.pInsPe;
        k2.pWood    = k2.wood === 'sph' ? k2.pWoodSph : k2.pWoodOsb;
        k2.pI250    = k2.pInsMw; // legacy sync
        k2.pI200    = k2.pInsPe; // legacy sync
        k2.pNails  = parseFloat(document.getElementById('sh-ks-pnails').value) || k2.pNails;
        k2.pMach   = parseFloat(document.getElementById('sh-ks-pmach').value) || k2.pMach;
        k2.pKwh    = parseFloat(document.getElementById('sh-ks-pkwh').value) || k2.pKwh;
        k2.kwhPerMachHour = parseFloat(document.getElementById('sh-ks-kwhmh').value) || k2.kwhPerMachHour;
        k2.pLabour = parseFloat(document.getElementById('sh-ks-plabour').value) || k2.pLabour;
        k2.pVAT    = parseFloat(document.getElementById('sh-ks-pvat').value) || k2.pVAT;
    }
    function syncInputsFromSettings() {
        var k2 = window.SH_KALK;
        function set(id, val){ var el=document.getElementById(id); if(el) el.value = val; }
        set('sh-ks-pwood-osb', k2.pWoodOsb || k2.pWood);
        set('sh-ks-pwood-sph', k2.pWoodSph || k2.pWood);
        set('sh-ks-pins-mw', k2.pInsMw || k2.pI250);
        set('sh-ks-pins-hw', k2.pInsHw || k2.pI250);
        set('sh-ks-pins-pe', k2.pInsPe || k2.pI200);
        set('sh-ks-pnails', k2.pNails);
        set('sh-ks-pmach', k2.pMach);
        set('sh-ks-pkwh', k2.pKwh);
        set('sh-ks-kwhmh', k2.kwhPerMachHour);
        set('sh-ks-plabour', k2.pLabour);
        set('sh-ks-pvat', k2.pVAT);
        ov.querySelectorAll('[data-wood]').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-wood') === k2.wood); });
        ov.querySelectorAll('[data-insul]').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-insul') === k2.insul); });
        var lbl = document.getElementById('sh-ks-wood-lbl');
        if(lbl) lbl.textContent = k2.wood === 'sph' ? 'Aktiv: Sperrholz' : 'Aktiv: OSB';
    }
    ['sh-ks-pwood-osb','sh-ks-pwood-sph','sh-ks-pins-mw','sh-ks-pins-hw','sh-ks-pins-pe','sh-ks-pnails','sh-ks-pmach','sh-ks-pkwh','sh-ks-kwhmh','sh-ks-plabour','sh-ks-pvat'].forEach(function(id) {
        document.getElementById(id).addEventListener('input', function() {
            readSettings();
            renderRows(visible);
            recalcSummary();
        });
    });

    // Material-Toggle
    ov.querySelectorAll('[data-wood]').forEach(function(btn) {
        btn.addEventListener('click', function() {
            window.SH_KALK.wood = btn.getAttribute('data-wood');
            window.SH_KALK.pWood = window.SH_KALK.wood === 'sph' ? window.SH_KALK.pWoodSph : window.SH_KALK.pWoodOsb;
            ov.querySelectorAll('[data-wood]').forEach(function(b) { b.classList.toggle('on', b === btn); });
            document.getElementById('sh-ks-wood-lbl').textContent = window.SH_KALK.wood === 'osb' ? 'Aktiv: OSB' : 'Aktiv: Sperrholz';
            renderRows(visible); recalcSummary();
        });
    });
    ov.querySelectorAll('[data-insul]').forEach(function(btn) {
        btn.addEventListener('click', function() {
            window.SH_KALK.insul = btn.getAttribute('data-insul');
            ov.querySelectorAll('[data-insul]').forEach(function(b) { b.classList.toggle('on', b === btn); });
            renderRows(visible); recalcSummary();
        });
    });

    // Zurücksetzen
    document.getElementById('sh-kalk-reset-btn').addEventListener('click', function() {
        Object.keys(qty).forEach(function(k) { delete qty[k]; });
        ov.querySelectorAll('.sh-qty-inp').forEach(function(i) { i.value = ''; i.classList.remove('active'); });
        recalcSummary();
        ov.querySelectorAll('[id^="shpos_"]').forEach(function(c) { c.textContent = '—'; });
    });

    // Einstellungen speichern
    document.getElementById('sh-kalk-save-btn').addEventListener('click', function() {
        readSettings();
        SH_KALK_saveSettings();
        this.textContent = '✓ Gespeichert!';
        var btn = this;
        setTimeout(function() { btn.textContent = '💾 Einstellungen speichern'; }, 1500);
    });

    var hb = document.getElementById('sh-kalk-herrmann-btn');
    if(hb) hb.addEventListener('click', function() {
        SH_KALK_loadHerrmannPriceFile(function(){
            SH_KALK_applyHerrmannPrices(true);
            syncInputsFromSettings();
            renderRows(visible);
            recalcSummary();
            var meta = window.SH_HERRMANN_PRICE_META || {};
            var note = document.getElementById('sh-kalk-price-note');
            if(note) note.textContent = 'HERRMANN Firmenpreise übernommen · Preisstand ' + (meta.priceDate || '-') + ' · Kürzel ' + (meta.editor || '-');
        });
    });

    var adminBtn = document.getElementById('sh-kalk-price-admin-btn');
    var adminPanel = document.getElementById('sh-price-admin');
    var adminStatus = document.getElementById('sh-price-admin-status');
    if(adminBtn && adminPanel) adminBtn.addEventListener('click', function() {
        adminPanel.style.display = adminPanel.style.display === 'none' ? 'block' : 'none';
    });
    function setAdminStatus(msg, isError) {
        if(adminStatus) {
            adminStatus.style.color = isError ? '#fecaca' : '#dcfce7';
            adminStatus.textContent = msg;
        }
    }
    var checkBtn = document.getElementById('sh-price-check-btn');
    if(checkBtn) checkBtn.addEventListener('click', function() {
        readSettings();
        var data = SH_KALK_collectPriceEditorData();
        var errors = SH_KALK_validateHerrmannPrices(data.values);
        if(errors.length) setAdminStatus('Fehler:\n- ' + errors.join('\n- '), true);
        else setAdminStatus('OK. Die Preisdatei ist vollständig.\nSpeicherort in PlayCanvas: kalkulation/herrmann_preise.json\nPreisstand: ' + data.meta.priceDate + ' · Bearbeiter: ' + data.meta.editor, false);
    });
    var exportBtn = document.getElementById('sh-price-export-btn');
    if(exportBtn) exportBtn.addEventListener('click', function() {
        readSettings();
        var data = SH_KALK_collectPriceEditorData();
        var errors = SH_KALK_validateHerrmannPrices(data.values);
        if(errors.length) { setAdminStatus('Export blockiert:\n- ' + errors.join('\n- '), true); return; }
        if(SH_KALK_downloadJsonFile(data, 'herrmann_preise.json')) {
            setAdminStatus('JSON wurde heruntergeladen.\nBitte diese Datei in PlayCanvas im Ordner kalkulation als herrmann_preise.json ersetzen.', false);
        } else {
            setAdminStatus('JSON konnte nicht heruntergeladen werden.', true);
        }
    });

    // Drucken / PDF
    document.getElementById('sh-kalk-print-btn').addEventListener('click', function() {
        readSettings(); recalcSummary();
        window.print();
    });

    // Schließen
    document.getElementById('sh-kalk-close-btn').addEventListener('click', function() {
        ov.style.transition = 'opacity 0.2s';
        ov.style.opacity = '0';
        setTimeout(function() { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 220);
    });

    // Initial rendern
    renderRows(visible);
    recalcSummary();
};

// ── Getter: aktueller Brutto-Preis für Topbar ────────────────────────────────
window.SH_KALK_getGross = function() { return window.SH_KALK._gross || 0; };

// ── Projekt Speichern / Laden ─────────────────────────────────────────────────
window.SH_KALK_saveProject = function(name) {
    try {
        var k = window.SHK || {};
        var project = {
            version:  2,
            name:     name || ('Projekt_' + new Date().toLocaleDateString('de-DE').replace(/\./g,'-')),
            date:     new Date().toISOString(),
            config: {
                sys:      k._sys      || '250',
                span:     k._span     || 'M',
                etagen:   k._etagen   || 1,
                nFloor:   k._nFloor   || 8,
                roofType: k._roofType || 'saddle',
                wallH:    k._wallH    || 'M',
                wallHArr: k._wallHArr || ['M','M','M'],
                wallHPult:k._wallHPult|| 0,
                gefalle:  k._gefalle  || 'vorne'
            },
            kalk: {
                wood:    window.SH_KALK.wood,
                insul:   window.SH_KALK.insul,
                pWood:   window.SH_KALK.pWood,
                pWoodOsb: window.SH_KALK.pWoodOsb,
                pWoodSph: window.SH_KALK.pWoodSph,
                pInsMw:  window.SH_KALK.pInsMw,
                pInsHw:  window.SH_KALK.pInsHw,
                pInsPe:  window.SH_KALK.pInsPe,
                pI250:   window.SH_KALK.pI250,
                pI200:   window.SH_KALK.pI200,
                pNails:  window.SH_KALK.pNails,
                pMach:   window.SH_KALK.pMach,
                pKwh:    window.SH_KALK.pKwh,
                kwhPerMachHour: window.SH_KALK.kwhPerMachHour,
                pLabour: window.SH_KALK.pLabour,
                pVAT:    window.SH_KALK.pVAT
            },
            currency: window.SHO_CURR ? { code: window.SHO_CURR.code, rate: window.SHO_CURR.rate, sym: window.SHO_CURR.sym } : {},
            lang: window.SHO_LANG ? { code: window.SHO_LANG.code } : {}
        };
        var json = JSON.stringify(project, null, 2);
        var blob = new Blob([json], { type: 'application/json' });
        var url  = URL.createObjectURL(blob);
        var a    = document.createElement('a');
        a.href   = url;
        a.download = project.name.replace(/[^a-zA-Z0-9_\-]/g,'_') + '.snaphouse';
        document.body.appendChild(a);
        a.click();
        setTimeout(function() { URL.revokeObjectURL(url); a.parentNode.removeChild(a); }, 1000);
        return true;
    } catch(e) {
        console.error('[SH_KALK] Speichern fehlgeschlagen:', e);
        return false;
    }
};

window.SH_KALK_loadProject = function(file, onDone) {
    if (!file) {
        // Datei-Dialog öffnen
        var inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = '.snaphouse,.json';
        inp.onchange = function() {
            if (inp.files && inp.files[0]) {
                window.SH_KALK_loadProject(inp.files[0], onDone);
            }
        };
        inp.click();
        return;
    }
    var reader = new FileReader();
    reader.onload = function(e) {
        try {
            var project = JSON.parse(e.target.result);
            var cfg = project.config || {};
            // SHK setzen
            if (window.SHK) {
                window.SHK._sys       = cfg.sys       || '250';
                window.SHK._span      = cfg.span      || 'M';
                window.SHK._etagen    = cfg.etagen    || 1;
                window.SHK._nFloor    = cfg.nFloor    || 8;
                window.SHK._roofType  = cfg.roofType  || 'saddle';
                window.SHK._wallH     = cfg.wallH     || 'M';
                window.SHK._wallHArr  = cfg.wallHArr  || ['M','M','M'];
                window.SHK._wallHPult = cfg.wallHPult || 0;
                window.SHK._gefalle   = cfg.gefalle   || 'vorne';
            }
            // SHO.konf setzen
            if (window.SHO && window.SHO.konf) {
                var k2 = SHO.konf;
                k2._sys = cfg.sys; k2._span = cfg.span; k2._etagen = cfg.etagen;
                k2._nFloor = cfg.nFloor; k2._roofType = cfg.roofType;
                k2._wallH = cfg.wallH; k2._wallHArr = cfg.wallHArr;
                k2._wallHPult = cfg.wallHPult; k2._gefalle = cfg.gefalle;
            }
            // Kalk-Einstellungen
            if (project.kalk) {
                Object.keys(project.kalk).forEach(function(k) { window.SH_KALK[k] = project.kalk[k]; });
                SH_KALK_saveSettings();
            }
            // Währung
            if (project.currency && project.currency.code && window.SH_setCurrencyForCC) {
                SH_setCurrencyForCC(project.currency.code);
            }
            // Haus bauen
            window._SH_WELCOME_LOADED = false;
            setTimeout(function() {
                if (window.SHO_buildHouse && window.SHO && window.SHO._self) {
                    window.SHO_buildHouse(window.SHO._self);
                }
                if (typeof onDone === 'function') onDone(project);
            }, 200);
            console.log('[SH_KALK] Projekt geladen:', project.name);
        } catch(ex) {
            console.error('[SH_KALK] Laden fehlgeschlagen:', ex);
            if (typeof onDone === 'function') onDone(null);
        }
    };
    reader.readAsText(file);
};

// ── PlayCanvas Script (minimal — alle Logik ist window-global) ──────────────
var SHKalkScript = pc.createScript('snapHouseKalkulation');
SHKalkScript.prototype.initialize = function() {
    console.log('[SHKalk] v1.0 init');
};
SHKalkScript.prototype.update = function() {};
