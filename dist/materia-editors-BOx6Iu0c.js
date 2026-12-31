const{S:e,b:t,t:n,a:a,p:o,N:l,i:i,A:s,c:r,l:_,r:c,d:d,f:m,s:h,D:p,e:u,g:b,h:g,j:f,k:v,m:y,n:w,o:x,q:k,u:$,v:S,w:z,x:E,R:A,P:j,y:T,M:C,z:L,B:O,C:F,E:B,F:D,G:P,H:M,I:I,J:W,K:H,L:V,O:R,Q:N,T:G,U:q,V:K,W:U,X:Z,Y:J,Z:Q,_:X,$:Y}=await import(globalThis[Symbol.for("materia.entry-url")]??new URL("./materia.js",import.meta.url).href),ee=globalThis.customElements,te=ee.define.bind(ee);ee.define=(e,t,n)=>ee.get(e)?void 0:te(e,t,n);function ne(t,o){const l=o?.locale||o?.language?o:this?.hass;if(null!=t.label)return n(t.label,l);const i=t.name||"";return e[`f_${i}`]?a(`f_${i}`,l):i.replace(/_/g," ").replace(/^\w/,e=>e.toUpperCase())}Object.assign(e,{e_custom_bypass:{en:"Custom bypass",nl:"Aangepast"},e_setup:{en:"Setup",nl:"Instellingen"},e_alarm_panel:{en:"Alarm panel",nl:"Alarmpaneel"},e_modes_offer_option:{en:"Modes to offer (optional)",nl:"Aangeboden modi (optioneel)"},e_leave_empty_offer:{en:"Empty: all modes that the alarm supports.",nl:"Leeg: alle modi die het alarm ondersteunt."},e_gesture:{en:"Gesture",nl:"Gebaar"},e_hold_for_ms:{en:"Hold for (ms, default 800)",nl:"Vasthouden (ms, standaard 800)"},e_keep_above_500ms:{en:"Use at least 500 ms. A shorter time can start the action by accident.",nl:"Gebruik minstens 500 ms. Een kortere tijd kan de actie per ongeluk starten."},e_allow_switch_betwee:{en:"Allow switching between armed modes",nl:"Wisselen tussen ingeschakelde modi toestaan"},e_off_by_defaul:{en:"Off: disarm first, then choose another mode.",nl:"Uit: eerst uitschakelen, dan een andere modus kiezen."},e_exit_delay_ms:{en:"Exit delay (ms)",nl:"Uitloopvertraging (ms)"},e_how_long_panel:{en:"The exit delay of your alarm. The card shows the progress. Empty: no progress.",nl:"De uitloopvertraging van je alarm. De kaart toont de voortgang. Leeg: geen voortgang."},e_entry_delay_ms:{en:"Entry delay (ms)",nl:"Ingangsvertraging (ms)"},e_same_for_countd:{en:"Same, for the countdown after someone comes in. Leave empty to breathe.",nl:"Idem, voor het aftellen nadat iemand binnenkomt. Leeg = ademen."},e_give_up_waitin:{en:"Give up waiting for the panel after (ms, default 20000)",nl:"Stop met wachten op het paneel na (ms, standaard 20000)"},e_how_long_card:{en:"How long the card waits for an answer from the alarm.",nl:"Hoe lang de kaart op een antwoord van het alarm wacht."},e_how_long_refusa:{en:"How long a refusal hint stays up (ms, default 2000)",nl:"Hoe lang een weigeringshint blijft staan (ms, standaard 2000)"},e_zones:{en:"Zones",nl:"Zones"},e_find_zones_automa:{en:"Find zones automatically",nl:"Zones automatisch zoeken"},e_entity_id_prefix:{en:"The start of the entity ID, for example sensor.zone. A list of zones replaces this.",nl:"Het begin van de entiteits-ID, bijvoorbeeld sensor.zone. Een lijst met zones vervangt dit."},e_zone_number_patter:{en:"Zone number pattern (default zone(\\d+)state$)",nl:"Patroon voor zonenummer (standaard zone(\\d+)state$)"},e_how_read_panel:{en:"How to find the zone number in the entity ID. Without a number there is no Bypass button.",nl:"Hoe je het zonenummer in de entiteits-ID vindt. Zonder nummer is er geen knop Overbruggen."},e_settle_before_zone:{en:"Settle before a zone counts as ready again (ms, default 8000)",nl:"Wachttijd voor een zone weer gereed telt (ms, standaard 8000)"},e_going_not_ready:{en:"How long a closed zone stays in the list. An open zone shows at once.",nl:"Hoe lang een gesloten zone in de lijst blijft. Een open zone verschijnt meteen."},e_treat_zones_flap:{en:"Treat zones that flap as movement detectors",nl:"Flappende zones als bewegingsmelders behandelen"},e_last_resort_fallba:{en:"A zone that changes often counts as a motion sensor. It then does not block arming.",nl:"Een zone die vaak wijzigt telt als bewegingssensor. Ze blokkeert het inschakelen dan niet."},e_change_before_zone:{en:"Changes before a zone counts as flapping (default 6)",nl:"Wijzigingen voor een zone als flappend telt (standaard 6)"},e_window_those_change:{en:"Window those changes are counted over (ms, default 60000)",nl:"Venster waarin die wijzigingen geteld worden (ms, standaard 60000)"},e_read_can_bypass:{en:"Read can_bypass as the bypass indicator",nl:"can_bypass lezen als overbrugindicator"},e_on_by_defaul:{en:"A ready zone that cannot be bypassed counts as bypassed. Turn off if this is wrong.",nl:"Een gerede zone die je niet kunt overbruggen telt als overbrugd. Zet uit als dit niet klopt."},e_trust_can_bypass:{en:"Trust can_bypass even when not ready",nl:"can_bypass ook vertrouwen bij niet gereed"},e_off_by_defaul2:{en:"Also for zones that are not ready.",nl:"Ook voor zones die niet gereed zijn."},e_allow_bypass_smoke:{en:"Allow bypassing smoke and heat detectors",nl:"Rook- en hittemelders overbruggen toestaan"},e_off_by_defaul3:{en:"Warning: with a bypassed 24-hour zone, the alarm does not detect fire there.",nl:"Opgelet: met een overbrugde 24-uurszone detecteert het alarm daar geen brand."},e_bypass_action:{en:"Bypass action",nl:"Bypass-actie"},e_fired_by_bypass:{en:"{zone} becomes the zone number. Empty: no Bypass button.",nl:"{zone} wordt het zonenummer. Leeg: geen knop Overbruggen."},e_un_bypass_action:{en:"Un-bypass action",nl:"Actie om bypass op te heffen"},e_fired_by_tappin:{en:"Fired by tapping a bypassed chip. Same {zone} substitution.",nl:"Uitgevoerd bij tikken op een overbrugde chip. Zelfde {zone}-vervanging."},e_layout:{en:"Layout",nl:"Indeling"},e_show_shape_state:{en:"Show the shape, state and sub-line",nl:"Vorm, status en subregel tonen"},e_show_explan_line:{en:"Show the explanation line under the buttons",nl:"Uitlegregel onder de knoppen tonen"},e_start_with_ready:{en:"Start with the ready zones expanded",nl:"Gerede zones opengeklapt starten"},e_list_zones_panel:{en:"List zones the panel cannot see",nl:"Zones tonen die het paneel niet ziet"},e_appearance:{en:"Appearance",nl:"Uiterlijk"},e_accent_while_armed:{en:"Accent while armed (default primary)",nl:"Accent tijdens inschakeling (standaard primary)"},e_worn_by_shape:{en:"For the shape and the button of the active mode.",nl:"Voor de vorm en de knop van de actieve modus."},e_ink_on_accent:{en:"Ink on that accent",nl:"Inkt op dat accent"},e_card_backgr:{en:"Card background",nl:"Kaartachtergrond"},e_card_text:{en:"Card text",nl:"Kaarttekst"},e_shape_glyph_while:{en:'Shape glyph while disarmed (default "shield")',nl:'Symbool in de vorm, uitgeschakeld (standaard "shield")'},e_shape_glyph_while2:{en:'Shape glyph while triggered (default "crisis-alert")',nl:'Symbool in de vorm, alarm (standaard "crisis-alert")'},e_mode_labels_icons:{en:"Mode labels and icons",nl:"Moduslabels en iconen"},e_custom_styles:{en:"Custom styles",nl:"Eigen stijlen"},e_custom_styles_css:{en:"CSS with ${JavaScript}",nl:"CSS met ${JavaScript}"},e_custom_styles_help:{en:"CSS for this card. The part in ${ } is JavaScript. Only use code that you trust.",nl:"CSS voor deze kaart. Het deel in ${ } is JavaScript. Gebruik alleen code die je vertrouwt."},e_actions:{en:"Actions",nl:"Acties"},e_tappin_shape:{en:"Tapping the shape",nl:"Tikken op de vorm"},e_zone_sensor:{en:"Zone sensor",nl:"Zonesensor"},e_door_window_contac:{en:"A door, window or contact.",nl:"Een deur, raam of contact."},e_name_option_defaul:{en:"Name",nl:"Naam"},e_icon_option:{en:"Icon (optional)",nl:"Icoon (optioneel)"},e_24_hour_zone:{en:"24-hour zone (smoke, heat, gas, water)",nl:"24-uurszone (rook, hitte, gas, water)"},e_normal_detect_from:{en:"Set this if the zone can be unavailable when the page opens. A 24-hour zone always blocks arming.",nl:"Stel dit in als de zone niet beschikbaar kan zijn bij het openen. Een 24-uurszone blokkeert altijd."},e_moveme_detect:{en:"Movement detector",nl:"Bewegingsmelder"},e_overri_automa_guess:{en:"On: the zone never blocks arming. Off: it always blocks. Empty: automatic.",nl:"Aan: de zone blokkeert het inschakelen nooit. Uit: ze blokkeert altijd. Leeg: automatisch."},e_return_player_after:{en:"Return to the player after (s without a touch, 0 = never)",nl:"Terug naar de speler na (s zonder aanraking, 0 = nooit)"},e_content:{en:"Content",nl:"Inhoud"},e_stack:{en:"Stack",nl:"Stapel"},e_row:{en:"Row",nl:"Rij"},e_grid:{en:"Grid",nl:"Raster"},e_kiosk_cover_player:{en:"Kiosk (cover | player, side panel)",nl:"Kiosk (hoes | speler, zijpaneel)"},e_column_number_grid:{en:"Columns (number or grid-template-columns)",nl:"Kolommen (aantal of grid-template-columns)"},e_gap_px:{en:"Gap (px)",nl:"Tussenruimte (px)"},e_paddin_px:{en:"Padding (px)",nl:"Binnenmarge (px)"},e_draw_surfac:{en:"Draw the surface",nl:"Oppervlak tekenen"},e_kiosk_panel:{en:"Kiosk panel",nl:"Kioskpaneel"},e_fill_screen_height:{en:"Fill the screen height",nl:"Schermhoogte vullen"},e_close_panel_after:{en:"Close the panel after (s without a touch, 0 = never)",nl:"Paneel sluiten na (s zonder aanraking, 0 = nooit)"},e_label:{en:"Label",nl:"Label"},e_attrib_fan_speed:{en:"Attribute (e.g. fan_speed) instead of the state",nl:"Attribuut (bv. fan_speed) in plaats van de status"},e_option_shown_as:{en:'Option shown as its own round button (e.g. "off")',nl:'Optie als eigen ronde knop (bv. "off")'},e_icon_for_button:{en:"Icon for that button",nl:"Icoon voor die knop"},e_lit_bar_color:{en:"Lit bar color",nl:"Kleur van verlichte balk"},e_glyph_color_on:{en:"Glyph color on the accent fill",nl:"Symboolkleur op de accentvulling"},e_advanced:{en:"Advanced",nl:"Geavanceerd"},e_overri_servic_domain:{en:"Override service (domain.service)",nl:"Andere service (domein.service)"},e_overri_servic_data:{en:"Override service data key",nl:"Andere data-sleutel voor de service"},e_scale:{en:"Scale",nl:"Schaal"},e_full_scale_value:{en:"Full-scale value (optional)",nl:"Volle-schaalwaarde (optioneel)"},e_all_bars_share:{en:"The value of a full bar. Empty: the highest value now.",nl:"De waarde van een volle balk. Leeg: de hoogste waarde van nu."},e_decima_places_option:{en:"Decimal places (optional)",nl:"Decimalen (optioneel)"},e_leave_empty_choose:{en:"Leave empty to choose per value: whole numbers above 100, one decimal below.",nl:"Leeg = per waarde: gehele getallen boven 100, één decimaal eronder."},e_words:{en:"Words",nl:"Woorden"},e_block_label_option:{en:"Block label (optional)",nl:"Bloklabel (optioneel)"},e_sits_top_left:{en:"Small text at the top left.",nl:"Kleine tekst linksboven."},e_freshn_note_option:{en:"Freshness note (optional)",nl:"Versheidsnotitie (optioneel)"},e_top_right_quiete:{en:"Small text at the top right, for example the time of the last update.",nl:"Kleine tekst rechtsboven, bijvoorbeeld de tijd van de laatste update."},e_status_line:{en:"Status line",nl:"Statusregel"},e_senten_page_opened:{en:"One sentence that tells what the bars show.",nl:"Eén zin die zegt wat de balken tonen."},e_status_icon:{en:"Status icon",nl:"Statusicoon"},e_status_icon_colour:{en:"Status icon colour",nl:"Kleur van het statusicoon"},e_footno_option:{en:"Footnote (optional)",nl:"Voetnoot (optioneel)"},e_quiete_than_status:{en:"Small text with the status, for example a note.",nl:"Kleine tekst bij de status, bijvoorbeeld een opmerking."},e_entity:{en:"Entity",nl:"Entiteit"},e_attrib_option:{en:"Attribute (optional)",nl:"Attribuut (optioneel)"},e_read_attrib_instea:{en:"Shows an attribute instead of the state.",nl:"Toont een attribuut in plaats van de status."},e_label_option_defaul:{en:"Name",nl:"Naam"},e_unit_option_defaul:{en:"Unit",nl:"Eenheid"},e_bar_colour:{en:"Bar colour",nl:"Balkkleur"},e_image_replac_icon:{en:"Image (replaces icon)",nl:"Afbeelding (vervangt icoon)"},e_fallba_image_shown:{en:"Fallback image (shown instead of the icon when there's no image)",nl:"Reserve-afbeelding (i.p.v. het icoon als er geen afbeelding is)"},e_active_backgr:{en:"Active background",nl:"Actieve achtergrond"},e_active_text_icon:{en:"Active text / icon",nl:"Actieve tekst / icoon"},e_show_last_change:{en:"Show last changed",nl:"Laatst gewijzigd tonen"},e_subtit_inline_with:{en:"Subtitle inline with state",nl:"Ondertitel naast de status"},e_slider_can_turn:{en:"Slider can turn off",nl:"Schuifregelaar kan uitzetten"},e_show_stop:{en:"Show stop",nl:"Stop tonen"},e_sub_type:{en:"Kind",nl:"Soort"},e_sub_type_button:{en:"Button",nl:"Knop"},e_sub_type_toggle:{en:"Toggle button",nl:"Schakelknop"},e_sub_type_cycle:{en:"Cycle button",nl:"Doorloopknop"},e_sub_type_group:{en:"Button group",nl:"Knoppengroep"},e_sub_label:{en:"Text on the button",nl:"Tekst op de knop"},e_sub_variant:{en:"Look",nl:"Uiterlijk"},e_sub_entity:{en:"Entity",nl:"Entiteit"},e_sub_entity_help:{en:"Leave empty to use the card's entity.",nl:"Laat leeg om de entiteit van de kaart te gebruiken."},e_group_buttons:{en:"Buttons in the group",nl:"Knoppen in de groep"},e_cycle_options:{en:"Options to step through",nl:"Opties om te doorlopen"},e_cycle_value:{en:"Value that means this option is active",nl:"Waarde waarbij deze optie actief is"},e_cycle_attribute:{en:"Attribute holding the value",nl:"Attribuut met de waarde"},e_cycle_attribute_help:{en:"For example current_tilt_position. Leave empty to compare with the state.",nl:"Bijvoorbeeld current_tilt_position. Laat leeg om met de status te vergelijken."},e_cycle_delay:{en:"Wait before sending the choice",nl:"Wachttijd voor de keuze verstuurd wordt"},e_label_option:{en:"Label (optional)",nl:"Label (optioneel)"},e_entity_holdin_select:{en:"Entity holding the selection (optional)",nl:"Entiteit met de selectie (optioneel)"},e_only_needed_when:{en:"Not needed when each item has its own entity.",nl:"Niet nodig als elk item een eigen entiteit heeft."},e_attrib_instea_state:{en:"Attribute (instead of the state)",nl:"Attribuut (in plaats van de status)"},e_multi_select_state:{en:"Multi-select (state is a comma-separated list)",nl:"Meervoudige keuze (status is een kommalijst)"},e_carous_horizo_scroll:{en:"Carousel (horizontal scroll instead of a wrapped grid)",nl:"Carrousel (horizontaal scrollen i.p.v. raster)"},e_auto_sort:{en:"Auto-sort",nl:"Automatisch sorteren"},e_sort_by_pick:{en:"Sort by pick frequency on load",nl:"Bij laden sorteren op keuzefrequentie"},e_reads_tracke_entity:{en:"Puts the values that you choose most often first.",nl:"Zet de waarden die je het vaakst kiest vooraan."},e_histor_window_in:{en:"History window, in days (default 30)",nl:"Geschiedenisvenster in dagen (standaard 30)"},e_select_tile_color:{en:"Selected tile color",nl:"Kleur geselecteerde tegel"},e_select_tile_text:{en:"Selected tile text",nl:"Tekst geselecteerde tegel"},e_second_line_option:{en:"Secondary line (optional)",nl:"Tweede regel (optioneel)"},e_entity_option_tile:{en:"Entity",nl:"Entiteit"},e_room_s_own:{en:"Shows this tile as on or off.",nl:"Toont deze tegel als aan of uit."},e_value_when_there:{en:"Value (when there's no per-item entity)",nl:"Waarde (als er geen entiteit per item is)"},e_action_overri_defaul:{en:"Action (overrides the default toggle/select)",nl:"Actie (vervangt standaard schakelen/kiezen)"},e_entity_holdin_select2:{en:"Entity holding the selection",nl:"Entiteit met de selectie"},e_show_check_on:{en:"Show the check on selected chips",nl:"Vinkje tonen op geselecteerde chips"},e_select_chip_color:{en:"Selected chip color",nl:"Kleur geselecteerde chip"},e_select_chip_text:{en:"Selected chip text",nl:"Tekst geselecteerde chip"},e_sensors:{en:"Sensors",nl:"Sensoren"},e_temper_sensor:{en:"Temperature sensor",nl:"Temperatuursensor"},e_humidi_sensor:{en:"Humidity sensor",nl:"Vochtigheidssensor"},e_outdoo_temper_sensor:{en:"Outdoor temperature sensor",nl:"Buitentemperatuursensor"},e_behavior:{en:"Behavior",nl:"Gedrag"},e_new_sectio:{en:"New section",nl:"Nieuwe sectie"},e_wallet_sectio_nested:{en:"Section with settings",nl:"Sectie met instellingen"},e_menu_tap_opens:{en:"Menu (tap opens options)",nl:"Menu (tikken opent opties)"},e_keep_height_talles:{en:"Keep the height of the tallest section (no reflow when cycling)",nl:"Hoogte van de hoogste sectie aanhouden (geen verspringen)"},e_dial:{en:"Dial",nl:"Draaiknop"},e_curren_temper_sensor:{en:"Current temperature sensors (optional; several are averaged)",nl:"Sensoren voor de huidige temperatuur (optioneel; meerdere geeft het gemiddelde)"},e_curren_humidi_sensor:{en:"Current humidity sensors (optional; several are averaged)",nl:"Sensoren voor de huidige vochtigheid (optioneel; meerdere geeft het gemiddelde)"},e_target_step:{en:"Target step",nl:"Stap voor doelwaarde"},e_defaul_step_report:{en:"Default: the step reported by the selected entity.",nl:"Standaard: de stap van de gekozen entiteit."},e_dial_min_defaul:{en:"Dial min (default: entity)",nl:"Draaiknop min (standaard: entiteit)"},e_dial_max_defaul:{en:"Dial max (default: entity)",nl:"Draaiknop max (standaard: entiteit)"},e_humidi_dial_min:{en:"Humidity dial min (default: entity)",nl:"Vochtigheid min (standaard: entiteit)"},e_humidi_dial_max:{en:"Humidity dial max (default: entity)",nl:"Vochtigheid max (standaard: entiteit)"},ed_cp_hold:{en:"Manual changes",nl:"Handmatige wijzigingen"},ed_cp_hold_default:{en:"A change on this card holds",nl:"Een wijziging op deze kaart geldt"},ed_cp_tank:{en:"Water tank",nl:"Watertank"},ed_cp_tank_level:{en:"Tank level (%)",nl:"Tankniveau (%)"},ed_cp_tank_full:{en:"Tank full",nl:"Tank vol"},ed_cp_tank_full_help:{en:"On when the tank is full. Empty: full at 100 %.",nl:"Aan als de tank vol is. Leeg: vol bij 100 %."},ed_cp_tank_emptied:{en:"When the tank is emptied",nl:"Als de tank geleegd is"},ed_cp_tank_emptied_help:{en:"Empty: turns off or presses the Tank full entity.",nl:"Leeg: zet de entiteit Tank vol uit of drukt erop."},ed_cp_hold_default_help:{en:"Only for a RoomMind room. RoomMind itself holds a change until its schedule changes.",nl:"Alleen voor een RoomMind-kamer. RoomMind zelf houdt een wijziging vast tot het schema wisselt."},ed_cp_hold_next:{en:"Until the schedule changes",nl:"Tot het schema wisselt"},ed_cp_hold_1:{en:"1 hour",nl:"1 uur"},ed_cp_hold_2:{en:"2 hours",nl:"2 uur"},ed_cp_hold_4:{en:"4 hours",nl:"4 uur"},ed_cp_hold_choices:{en:"Show the hold choices",nl:"Keuzes voor de duur tonen"},ed_cp_hold_choices_help:{en:"Buttons to keep a change for 1, 2 or 4 hours.",nl:"Knoppen om een wijziging 1, 2 of 4 uur te behouden."},e_steppe_placem:{en:"Stepper placement",nl:"Plaats van de knoppen"},e_vertic_beside_dial:{en:"Vertical, beside the dial",nl:"Verticaal, naast de draaiknop"},e_below_dial:{en:"Below the dial",nl:"Onder de draaiknop"},e_wave_animat:{en:"Wave animation",nl:"Golfanimatie"},ed_climate_show_modes:{en:"Show the mode buttons",nl:"Modusknoppen tonen"},ed_climate_hvac_modes:{en:"Modes to show",nl:"Te tonen modi"},ed_climate_hvac_modes_help:{en:"None selected: every mode the thermostat offers",nl:"Niets gekozen: elke modus die de thermostaat aanbiedt"},ed_mode_off:{en:"Off",nl:"Uit"},ed_mode_heat:{en:"Heat",nl:"Verwarmen"},ed_mode_cool:{en:"Cool",nl:"Koelen"},ed_mode_heat_cool:{en:"Heat/cool",nl:"Verwarmen/koelen"},ed_mode_auto:{en:"Auto",nl:"Auto"},e_auto_hvac_action:{en:"Auto (hvac_action, or inferred from temps)",nl:"Auto (hvac_action, of afgeleid uit temperaturen)"},e_always_whenev_mode:{en:"Always (whenever the mode is on)",nl:"Altijd (zolang de modus aan is)"},e_never:{en:"Never",nl:"Nooit"},e_entity_reflec_drive:{en:"Entity to reflect and drive (optional)",nl:"Entiteit om te tonen en te sturen (optioneel)"},e_with_entity_no:{en:"The gesture turns this entity on. A tap turns it off. Empty: only the action runs.",nl:"Het gebaar zet deze entiteit aan. Een tik zet ze uit. Leeg: alleen de actie start."},e_state_counts_as:{en:"State that counts as active",nl:"Status die als actief telt"},e_defaul_usual_on:{en:"Empty: on, open or unlocked.",nl:"Leeg: aan, open of ontgrendeld."},e_action_when_commit:{en:"Action when committing",nl:"Actie bij bevestigen"},e_fired_when_gestur:{en:"Fired when the gesture completes. Overrides the default turn-on.",nl:"Uitgevoerd als het gebaar voltooid is. Vervangt het standaard aanzetten."},e_action_when_switch:{en:"Action when switching off",nl:"Actie bij uitzetten"},e_fired_by_active:{en:"Fired by the active face. Overrides the default turn-off.",nl:"Uitgevoerd door de actieve kant. Vervangt het standaard uitzetten."},e_commit_gestur:{en:"Commit gesture",nl:"Bevestigingsgebaar"},e_press_hold:{en:"Press and hold",nl:"Ingedrukt houden"},e_slide_across:{en:"Slide across",nl:"Overschuiven"},e_which_direct_needs:{en:"Which direction needs the gesture",nl:"Welke richting het gebaar vraagt"},e_turnin_on_only:{en:"Choose both when turning off is also a risk.",nl:"Kies beide als uitzetten ook een risico is."},e_only_turnin_on:{en:"Only turning on",nl:"Enkel aanzetten"},e_both_direct:{en:"Both directions",nl:"Beide richtingen"},e_fracti_track_cross:{en:"Fraction of the track to cross (default 0.55)",nl:"Deel van de baan om over te schuiven (standaard 0,55)"},e_give_up_waitin2:{en:"Give up waiting for the entity after (ms, default 10000)",nl:"Stop met wachten op de entiteit na (ms, standaard 10000)"},e_eyebro_option:{en:"Eyebrow (optional)",nl:"Bovenregel (optioneel)"},e_gestur_label:{en:"Gesture label",nl:"Gebaarlabel"},e_instru_across_track:{en:"A short text on the slider.",nl:"Een korte tekst op de schuifregelaar."},e_warnin_conseq_line:{en:"Warning / consequence line",nl:"Waarschuwings- / gevolgregel"},e_point_card_shown:{en:"Tells what happens, before and during the gesture.",nl:"Zegt wat er gebeurt, voor en tijdens het gebaar."},e_colour_warnin_line:{en:"Colour the warning line",nl:"Waarschuwingsregel kleuren"},e_label_while_active:{en:"Label while active",nl:"Label indien actief"},e_captio_while_active:{en:"Caption while active",nl:"Bijschrift indien actief"},e_falls_back_warnin:{en:"Falls back to the warning line above when empty.",nl:"Leeg = de waarschuwingsregel hierboven."},e_active_face_hint:{en:'Active face hint (default "Tap to stop")',nl:'Hint op de actieve kant (standaard "Tik om te stoppen")'},e_while_waitin_defaul:{en:'While waiting (default "Working…")',nl:'Tijdens wachten (standaard "Bezig…")'},e_backgr_while_active:{en:"Background while active",nl:"Achtergrond indien actief"},e_text_while_active:{en:"Text while active",nl:"Tekst indien actief"},e_gestur_track:{en:"Gesture track",nl:"Gebaarbaan"},e_text_on_track:{en:"Text on the track",nl:"Tekst op de baan"},e_slide_handle:{en:"Slide handle",nl:"Schuifknop"},e_handle_glyph:{en:"Handle glyph",nl:"Symbool op de knop"},e_icon_while_active:{en:'Icon while active (default "check-circle")',nl:'Icoon indien actief (standaard "check-circle")'},e_icon_on_gestur:{en:"Icon on the gesture handle (optional)",nl:"Icoon op de gebaarknop (optioneel)"},e_doorbe_entity:{en:"Doorbell entity",nl:"Deurbelentiteit"},e_on_ringin_countd:{en:"on = ringing. The countdown runs from its last change.",nl:"aan = belt. Het aftellen loopt vanaf de laatste wijziging."},e_popup_timeou_second:{en:"Popup timeout (seconds)",nl:"Pop-up time-out (seconden)"},e_match_popup_timeou:{en:"Match the popup timeout so the top bar and the dialog agree.",nl:"Gelijk aan de pop-up time-out, zodat bovenbalk en dialoog overeenkomen."},e_ring_length_second:{en:"Ring length (seconds)",nl:"Beldduur (seconden)"},e_how_long_chime:{en:"How long the bell sounds. Empty: as long as the pop-up.",nl:"Hoe lang de bel klinkt. Leeg: even lang als de pop-up."},e_eyebro_while_ringin:{en:"Eyebrow while ringing (default: Doorbell)",nl:"Bovenregel bij bellen (standaard: Deurbel)"},e_where_ring_from:{en:"Where the ring is from (default: Front door)",nl:"Waar er gebeld wordt (standaard: Voordeur)"},e_previe_phase_demo:{en:"Preview a phase (demo)",nl:"Fase voorvertonen (demo)"},e_forces_card_s:{en:"For testing only. Clear this for normal use.",nl:"Alleen om te testen. Maak dit leeg voor normaal gebruik."},e_ringing:{en:"Ringing",nl:"Belt"},e_opened:{en:"Opened",nl:"Geopend"},e_lapsed:{en:"Lapsed",nl:"Verlopen"},e_buzz_panel:{en:"Buzz panel",nl:"Zoemerpaneel"},e_tap_buzz_action:{en:"Tap-to-buzz action",nl:"Actie om open te zoemen"},e_street_door_buzzer:{en:"The street-door buzzer. Leave empty to hide the panel.",nl:"De zoemer van de straatdeur. Leeg verbergt het paneel."},e_buzzin_indica:{en:"Buzzing indicator",nl:"Zoemindicator"},e_on_buzzin_usuall:{en:"on = buzzing (usually the buzzer script itself).",nl:"aan = zoemt (meestal het zoemerscript zelf)."},e_panel_title_defaul:{en:"Panel title (default: Buzz in)",nl:"Paneeltitel (standaard: Opendoen)"},e_panel_sub_line:{en:"Panel sub-line",nl:"Subregel van het paneel"},e_defaul_street_door:{en:'Default: "Street door only", translated with the dashboard.',nl:'Standaard: "Enkel de straatdeur", vertaald met het dashboard.'},e_open_panel:{en:"Open panel",nl:"Openpaneel"},e_lock:{en:"Lock",nl:"Slot"},e_gestur_unlock_leave:{en:"The gesture unlocks this. Leave empty to hide the panel.",nl:"Het gebaar ontgrendelt dit. Leeg verbergt het paneel."},e_open_gestur:{en:"Open gesture",nl:"Gebaar om te openen"},e_slide:{en:"Slide",nl:"Schuiven"},e_hold:{en:"Hold",nl:"Vasthouden"},e_open_action_replac:{en:"Open action (replaces the plain unlock)",nl:"Openactie (vervangt het gewone ontgrendelen)"},e_for_let_them:{en:"Runs instead of unlocking. Locking always uses the lock.",nl:"Start in plaats van ontgrendelen. Vergrendelen gebruikt altijd het slot."},e_panel_title_defaul2:{en:"Panel title (default: Open the front door)",nl:"Paneeltitel (standaard: Open de voordeur)"},e_defaul_unlock_front:{en:'Default: "Unlocks the front door for your visitor.", translated with the dashboard.',nl:'Standaard: "Ontgrendelt de voordeur voor je bezoeker.", vertaald met het dashboard.'},e_bottom_row:{en:"Bottom row",nl:"Onderste rij"},e_empty_hides_button:{en:"Empty hides the button. The whole row hides when nothing in it is configured.",nl:"Leeg verbergt de knop. De rij verdwijnt als er niets in ingesteld is."},e_empty_hides_button2:{en:"Empty hides the button.",nl:"Leeg verbergt de knop."},e_mute_toggle_entity:{en:"Mute toggle entity",nl:"Entiteit om te dempen"},e_input_boolea_silenc:{en:"input_boolean silencing the chime. Empty hides the button.",nl:"input_boolean die de bel dempt. Leeg verbergt de knop."},e_entity_option:{en:"Entity (optional)",nl:"Entiteit (optioneel)"},e_with_entity_header:{en:"Adds a switch to the row. Empty: only a title.",nl:"Voegt een schakelaar toe aan de rij. Leeg: alleen een titel."},e_second_text_templa:{en:"Secondary text / template",nl:"Tweede tekst / template"},e_behaviour:{en:"Behaviour",nl:"Gedrag"},e_open_by_defaul:{en:"Open by default",nl:"Standaard open"},e_show_switch_in:{en:"Show the switch in the header",nl:"Schakelaar in de kop tonen"},e_only_applie_when:{en:"Only applies when an entity is set.",nl:"Enkel als er een entiteit is."},e_flat_no_card:{en:"No background",nl:"Geen achtergrond"},e_row_color_escala:{en:"Row color (e.g. escalate from state)",nl:"Rijkleur (bv. escaleren vanuit de status)"},e_text_icon_color:{en:"Text / icon color",nl:"Kleur tekst / icoon"},e_switch_track_color:{en:"Switch track color when on",nl:"Kleur schakelaarbaan indien aan"},e_switch_thumb_color:{en:"Switch thumb color when on",nl:"Kleur schakelaarknop indien aan"},e_switch_action_overri:{en:"Switch action (overrides toggling the entity)",nl:"Schakelaaractie (vervangt het schakelen van de entiteit)"},e_moon_phase_sensor:{en:"Moon phase sensor (default: sensor.moon)",nl:"Maanfasesensor (standaard: sensor.moon)"},e_days_shown:{en:"Days shown",nl:"Getoonde dagen"},e_tap_day_expand:{en:"Tap a day to expand its hourly detail",nl:"Tik op een dag voor het uurdetail"},e_show_precip_chance:{en:"Show precipitation chance",nl:"Neerslagkans tonen"},e_hide_below:{en:"Hide below (%)",nl:"Verbergen onder (%)"},e_label_for_today:{en:"Label for today",nl:"Label voor vandaag"},e_header_title:{en:"Header title",nl:"Koptitel"},e_show_header:{en:"Show header",nl:"Kop tonen"},e_hours_shown:{en:"Hours shown",nl:"Getoonde uren"},e_percen_fillin_cookie:{en:"Percent (filling cookie)",nl:"Percentage (vullend koekje)"},e_batter_vertic_bar:{en:"Battery (vertical bar)",nl:"Batterij (verticale balk)"},e_temper_thermo:{en:"Temperature (thermometer)",nl:"Temperatuur (thermometer)"},e_power_load_bars:{en:"Power (load bars)",nl:"Vermogen (belastingsbalken)"},e_energy:{en:"Energy",nl:"Energie"},e_on_off_spinni:{en:"On/off (spinning star)",nl:"Aan/uit (draaiende ster)"},e_plain_value:{en:"Plain value",nl:"Gewone waarde"},e_robot_vacuum_state:{en:"Robot vacuum (state + room + battery bar)",nl:"Robotstofzuiger (status + kamer + batterijbalk)"},e_gauge_tile_floods:{en:"Gauge · tile floods to the value",nl:"Meter · tegel vult tot de waarde"},e_gauge_value_over:{en:"Gauge · value over a track",nl:"Meter · waarde boven een baan"},e_gauge_ladder_bars:{en:"Gauge · ladder of bars",nl:"Meter · ladder van balken"},e_gauge_ring_beside:{en:"Gauge · ring beside the value",nl:"Meter · ring naast de waarde"},e_gauge_positi_on:{en:"Gauge · position on a ramp, with reference marks",nl:"Meter · positie op een helling, met referentiemerken"},e_gauge_zones:{en:"Gauge · zones with limits",nl:"Meter · zones met grenzen"},e_forecast_hours:{en:"Forecast · a bar per hour",nl:"Voorspelling · een balk per uur"},e_zones:{en:"Zones",nl:"Zones"},e_zone_n:{en:"Zone {n}",nl:"Zone {n}"},e_zone_add:{en:"Add zone",nl:"Zone toevoegen"},e_zone_to:{en:"Up to",nl:"Tot"},e_zone_to_hint:{en:"Empty: up to the end of the scale.",nl:"Leeg: tot het einde van de schaal."},e_zone_entity:{en:"Up to the value of an entity (replaces the number)",nl:"Tot de waarde van een entiteit (vervangt het getal)"},e_zone_closed:{en:"Closed (hatched)",nl:"Afgesloten (gearceerd)"},e_show_value:{en:"Show value",nl:"Waarde tonen"},e_forecast_attribute:{en:"Forecast attribute",nl:"Attribuut met de voorspelling"},e_forecast_attribute_hint:{en:"Empty: found automatically.",nl:"Leeg: wordt automatisch gevonden."},e_forecast_key:{en:"Value name in the forecast",nl:"Naam van de waarde in de voorspelling"},e_forecast_key_hint:{en:"Empty: found automatically. Example: pv_estimate10.",nl:"Leeg: wordt automatisch gevonden. Voorbeeld: pv_estimate10."},e_actual_entity:{en:"Measured by",nl:"Gemeten door"},e_show_x_axis:{en:"Show the hours below",nl:"Uren onderaan tonen"},e_show_y_axis:{en:"Show values at the side",nl:"Waarden aan de zijkant tonen"},e_auto_unit:{en:"Switch units automatically",nl:"Eenheid automatisch wisselen"},e_auto_unit_hint:{en:"Wh below 1 kWh, W below 1 kW.",nl:"Wh onder 1 kWh, W onder 1 kW."},e_actual_entity_hint:{en:"An energy meter or a power sensor. It fills the bars with the real values.",nl:"Een energiemeter of een vermogenssensor. Die vult de balken met de echte waarden."},e_histor_area_sparkl:{en:"History · area sparkline hero",nl:"Geschiedenis · vlakgrafiek"},e_histor_bare_line:{en:"History · bare line",nl:"Geschiedenis · kale lijn"},e_histor_bar_per:{en:"History · a bar per day",nl:"Geschiedenis · een balk per dag"},e_histor_event_ticks:{en:"History · event ticks (tonal row)",nl:"Geschiedenis · gebeurtenisstreepjes"},e_summar_value_histor:{en:"Summary · value, history and supporting metrics",nl:"Overzicht · waarde, geschiedenis en extra metingen"},e_summar_progre_ring:{en:"Summary · progress ring and authored copy",nl:"Overzicht · voortgangsring en eigen tekst"},e_category:{en:"Category",nl:"Categorie"},e_title:{en:"Title",nl:"Titel"},e_icon_overri_entity:{en:"Icon (overrides entity icon)",nl:"Icoon (vervangt het entiteitsicoon)"},e_subtitle:{en:"Subtitle",nl:"Ondertitel"},e_active_state_binary:{en:"Active state (binary)",nl:"Actieve status (binair)"},e_option_state_value:{en:"Optional state value or template for active styling, e.g. Charging.",nl:"Optionele statuswaarde of template voor actieve stijl, bv. Charging."},e_scale_min_defaul:{en:"Scale min (default 10°)",nl:"Schaal min (standaard 10°)"},e_scale_max_defaul:{en:"Scale max (default 30°)",nl:"Schaal max (standaard 30°)"},e_full_load_watts:{en:"Full-load watts (default 3000)",nl:"Vollast in watt (standaard 3000)"},e_number_bars_defaul:{en:"Number of bars (default 5)",nl:"Aantal balken (standaard 5)"},e_scale_min_defaul2:{en:"Scale min (default: the entity's min attribute, else 0)",nl:"Schaal min (standaard: min-attribuut van de entiteit, anders 0)"},e_scale_max_defaul2:{en:"Scale max (default: the entity's max attribute, else 100 for a %)",nl:"Schaal max (standaard: max-attribuut van de entiteit, anders 100 voor %)"},e_withou_max_gauge:{en:"Without a maximum the tile shows only the value.",nl:"Zonder maximum toont de tegel alleen de waarde."},e_captio_under_gauge:{en:"Caption under the gauge",nl:"Bijschrift onder de meter"},e_your_senten_in:{en:"You can use {value} {min} {max} {unit} {percent}. Empty: the maximum.",nl:"Je kunt {value} {min} {max} {unit} {percent} gebruiken. Leeg: het maximum."},e_decima_places_defaul:{en:"Decimal places (default: at most 1)",nl:"Decimalen (standaard: hoogstens 1)"},e_which_end_good:{en:"Which end is good",nl:"Welke kant goed is"},e_left_empty_ramp:{en:"Says if a high value is good or bad. Empty: no colors.",nl:"Zegt of een hoge waarde goed of slecht is. Leeg: geen kleuren."},e_low_values_are:{en:"Low values are good (consumption, latency)",nl:"Lage waarden zijn goed (verbruik, vertraging)"},e_high_values_are:{en:"High values are good (efficiency, signal)",nl:"Hoge waarden zijn goed (rendement, signaal)"},e_label_at_low:{en:"Label at the low end",nl:"Label aan de lage kant"},e_your_words_placeh:{en:"Your words. Placeholders: {bound} {unit} {value} {min} {max}. Empty shows the bare bound.",nl:"Je eigen woorden. Plaatshouders: {bound} {unit} {value} {min} {max}. Leeg = de grens zelf."},e_label_at_high:{en:"Label at the high end",nl:"Label aan de hoge kant"},e_same_placeh_empty:{en:"Same placeholders. Empty shows the bare bound.",nl:"Zelfde plaatshouders. Leeg = de grens zelf."},e_show_change_pill:{en:"Show the change pill",nl:"Wijzigingspil tonen"},e_fetche_histor_only:{en:"Shows the change over time.",nl:"Toont de wijziging in de tijd."},e_paired_batter_sensor:{en:"Paired battery sensor (adds the vertical bar)",nl:"Gekoppelde batterijsensor (voegt de verticale balk toe)"},e_histor_bars_days:{en:"History bars (days)",nl:"Geschiedenisbalken (dagen)"},e_what_each_histor:{en:"What each history bar measures",nl:"Wat elke geschiedenisbalk meet"},e_change_across_day:{en:"Change across the day",nl:"Wijziging over de dag"},e_average:{en:"Average",nl:"Gemiddelde"},e_minimum:{en:"Minimum",nl:"Minimum"},e_maximum:{en:"Maximum",nl:"Maximum"},e_sum_sample:{en:"Sum of samples",nl:"Som van metingen"},e_number_sample:{en:"Number of samples",nl:"Aantal metingen"},e_suppor_metric_1:{en:"Supporting metric 1",nl:"Extra meting 1"},e_metric_1_label:{en:"Metric 1 label",nl:"Label meting 1"},e_metric_1_displa:{en:"Metric 1 display override",nl:"Weergave meting 1 overschrijven"},e_option_jinja_text:{en:"You can use {value} {unit} {state} {history_changed} {history_date} {history_time}.",nl:"Je kunt {value} {unit} {state} {history_changed} {history_date} {history_time} gebruiken."},e_metric_1_tap:{en:"Metric 1 tap action",nl:"Tikactie meting 1"},e_suppor_metric_2:{en:"Supporting metric 2",nl:"Extra meting 2"},e_metric_2_label:{en:"Metric 2 label",nl:"Label meting 2"},e_metric_2_displa:{en:"Metric 2 display override",nl:"Weergave meting 2 overschrijven"},e_metric_2_tap:{en:"Metric 2 tap action",nl:"Tikactie meting 2"},e_suppor_metric_3:{en:"Supporting metric 3",nl:"Extra meting 3"},e_metric_3_label:{en:"Metric 3 label",nl:"Label meting 3"},e_metric_3_displa:{en:"Metric 3 display override",nl:"Weergave meting 3 overschrijven"},e_metric_3_tap:{en:"Metric 3 tap action",nl:"Tikactie meting 3"},e_refres_histor_every:{en:"Refresh history every N minutes",nl:"Geschiedenis vernieuwen elke N minuten"},e_headline:{en:"Headline",nl:"Kop"},e_footer:{en:"Footer",nl:"Voettekst"},e_footer_icon:{en:"Footer icon",nl:"Voettekst-icoon"},e_detail_status_sensor:{en:"Detailed status sensor (shown as the state)",nl:"Gedetailleerde statussensor (als status getoond)"},e_curren_room_sensor:{en:"Current room sensor (shown while cleaning)",nl:"Huidige-kamersensor (getoond tijdens poetsen)"},e_batter_sensor_adds:{en:"Battery sensor (adds the vertical bar)",nl:"Batterijsensor (voegt de verticale balk toe)"},e_critic_dry_defaul:{en:"Very dry up to",nl:"Heel droog tot"},e_water_soon_defaul:{en:"Dry up to",nl:"Droog tot"},e_overwa_defaul_60:{en:"Too wet above",nl:"Te nat boven"},e_needs_water_now:{en:'"Needs water now" label',nl:'Label "Nu water nodig"'},e_water_soon_label:{en:'"Water soon" label',nl:'Label "Binnenkort water"'},e_optima_label:{en:'"Optimal" label',nl:'Label "Optimaal"'},e_overwa_label:{en:'"Overwatered" label',nl:'Label "Te veel water"'},e_fill_surface:{en:"Fill surface",nl:"Oppervlak van de vulling"},e_surface_auto:{en:"Automatic (wave for humidity and moisture)",nl:"Automatisch (golf bij vochtigheid en bodemvocht)"},e_surface_wave:{en:"Moving wave",nl:"Bewegende golf"},e_surface_still:{en:"Still",nl:"Stil"},e_days_histor_defaul:{en:"Days of history (default 3)",nl:"Dagen geschiedenis (standaard 3)"},e_kept_short_on:{en:"Home Assistant must keep this many days of history.",nl:"Home Assistant moet zoveel dagen geschiedenis bewaren."},e_what_each_bar:{en:"What each bar measures (default: change)",nl:"Wat elke balk meet (standaard: wijziging)"},e_change_how_much:{en:"change = how much the value moved that day (counters). mean/min/max/sum/count for measurements.",nl:"change = hoeveel de waarde die dag bewoog (tellers). mean/min/max/sum/count voor metingen."},e_separa_captio_period:{en:"Separate caption period",nl:"Aparte periode voor het bijschrift"},e_keeps_visibl_bars:{en:"The period of the total in the text. Use {summary_delta} {summary_delta_signed} {summary_delta_pct}.",nl:"De periode van het totaal in de tekst. Gebruik {summary_delta} {summary_delta_signed} {summary_delta_pct}."},e_curren_calend_month:{en:"Current calendar month",nl:"Huidige kalendermaand"},e_hours_histor_defaul:{en:"Hours of history (default 24)",nl:"Uren geschiedenis (standaard 24)"},e_window_longer_than:{en:"A window longer than your recorder keeps returns nothing at all.",nl:"Een venster langer dan je recorder bewaart geeft niets terug."},e_points_plotte_defaul:{en:"Points plotted (default 48)",nl:"Getekende punten (standaard 48)"},e_change_pill_text:{en:"Change pill text",nl:"Tekst van de wijzigingspil"},e_placeh_delta_delta:{en:"Placeholders: {delta} {delta_pct} {from} {to} {unit} {hours} {days}. Empty shows just the signed change.",nl:"Plaatshouders: {delta} {delta_pct} {from} {to} {unit} {hours} {days}. Leeg = enkel de wijziging met teken."},e_caption:{en:"Caption",nl:"Bijschrift"},e_your_words_placeh2:{en:"You can use {value} {unit} {hours} {days} {buckets} {summary_delta} {summary_delta_signed} {summary_delta_pct}.",nl:"Je kunt {value} {unit} {hours} {days} {buckets} {summary_delta} {summary_delta_signed} {summary_delta_pct} gebruiken."},e_refres_every_n:{en:"Refresh every N minutes (default 5)",nl:"Vernieuwen elke N minuten (standaard 5)"},e_histor_polled_on:{en:"History is polled on this interval, never on every state change.",nl:"Geschiedenis wordt op dit interval opgehaald, nooit bij elke statuswijziging."},e_accent_color_fill:{en:"Accent color (fill / bars / star)",nl:"Accentkleur (vulling / balken / ster)"},e_tile_color:{en:"Tile color",nl:"Tegelkleur"},e_text_color:{en:"Text color",nl:"Tekstkleur"},e_show_icon_beside:{en:"Show icon beside the heading",nl:"Icoon naast de kop tonen"},e_heading:{en:"Heading",nl:"Kop"},e_style:{en:"Style",nl:"Stijl"},e_right_aligne_meta:{en:"Right-aligned meta line",nl:"Rechts uitgelijnde metaregel"},e_eyebro_text:{en:"Eyebrow text",nl:"Bovenregeltekst"},e_eyebro_icon:{en:"Eyebrow icon",nl:"Bovenregelicoon"},e_big_title_defaul:{en:"Big title (defaults to the state)",nl:"Grote titel (standaard de status)"},e_headli_number_defaul:{en:"Headline number (defaults to the state)",nl:"Groot getal (standaard de status)"},e_unit_after_number:{en:"Unit after the number",nl:"Eenheid na het getal"},e_captio_beside_number:{en:"Caption beside the number",nl:"Bijschrift naast het getal"},e_sub_line:{en:"Sub-line",nl:"Subregel"},e_emphasis:{en:"Emphasis",nl:"Nadruk"},e_hero_owns_panel:{en:"Large: the main part of the page. Small: beside another large card.",nl:"Groot: het hoofddeel van de pagina. Klein: naast een andere grote kaart."},e_hero_filled_owns:{en:"Large",nl:"Groot"},e_sideki_quiet_peer:{en:"Small",nl:"Klein"},e_state_s_count:{en:"State(s) that count as active",nl:"Status(sen) die als actief tellen"},e_show_turnin_burst:{en:"Show the turning burst",nl:"Draaiende uitbarsting tonen"},e_backgr_at_rest:{en:"Background at rest",nl:"Achtergrond in rust"},e_text_at_rest:{en:"Text at rest",nl:"Tekst in rust"},e_name_option:{en:"Name (optional)",nl:"Naam (optioneel)"},e_extern_humidi_sensor:{en:"External humidity sensor",nl:"Externe vochtigheidssensor"},e_humidi_step_option:{en:"Humidity step (optional)",nl:"Vochtigheidsstap (optioneel)"},e_show_device_modes:{en:"Show device modes",nl:"Toestelmodi tonen"},e_card_action:{en:"Card action",nl:"Kaartactie"},e_menu_alignm:{en:"Menu alignment",nl:"Menu-uitlijning"},e_below_right_aligne:{en:"Below · right-aligned",nl:"Onder · rechts uitgelijnd"},e_below_left_aligne:{en:"Below · left-aligned",nl:"Onder · links uitgelijnd"},e_above_right_aligne:{en:"Above · right-aligned",nl:"Boven · rechts uitgelijnd"},e_above_left_aligne:{en:"Above · left-aligned",nl:"Boven · links uitgelijnd"},e_attrib_holdin_level:{en:"Attribute holding the level",nl:"Attribuut met het niveau"},e_defaul_per_domain:{en:"Defaults per domain: volume_level, brightness, percentage, current_position. Leave empty for number helpers.",nl:"Standaard per domein: volume_level, brightness, percentage, current_position. Leeg voor nummerhelpers."},e_leadin_icon:{en:"Leading icon",nl:"Icoon vooraan"},e_traili_contro_entity:{en:"Trailing control entity",nl:"Entiteit voor bediening achteraan"},e_adds_aligne_circul:{en:"Adds a round on and off button beside the slider.",nl:"Voegt een ronde aan-uitknop toe naast de schuifregelaar."},e_traili_contro_icon:{en:"Trailing control icon",nl:"Icoon bediening achteraan"},e_traili_contro_access:{en:"Trailing control accessible label",nl:"Toegankelijk label bediening achteraan"},e_traili_contro_action:{en:"Trailing control action",nl:"Actie bediening achteraan"},e_range:{en:"Range",nl:"Bereik"},e_left_empty_these:{en:"Left empty, these come from the entity",nl:"Leeg komen deze van de entiteit"},e_minimu_entity_units:{en:"Minimum (entity units)",nl:"Minimum (eenheden van de entiteit)"},e_maximu_entity_units:{en:"Maximum (entity units)",nl:"Maximum (eenheden van de entiteit)"},e_maximu_from_helper:{en:"Maximum from helper",nl:"Maximum uit helper"},e_option_number_input:{en:"Optional number/input_number whose live state caps the slider.",nl:"Optionele number/input_number waarvan de status de schuifregelaar begrenst."},e_maximu_helper_scale:{en:"Maximum helper scale factor",nl:"Schaalfactor van de maximumhelper"},e_for_exampl_0:{en:"For example 0.01 converts a percentage helper (60) to media volume (0.60).",nl:"Bv. 0,01 zet een percentagehelper (60) om naar mediavolume (0,60)."},e_step_entity_units:{en:"Step (entity units)",nl:"Stap (eenheden van de entiteit)"},e_unit_shown_after:{en:"Unit shown after the value",nl:"Eenheid na de waarde"},e_defaul_entity_s:{en:"Defaults to the entity's unit, or % for volume and brightness.",nl:"Standaard de eenheid van de entiteit, of % voor volume en helderheid."},e_container:{en:"Container",nl:"Container"},e_filled_card:{en:"Filled card",nl:"Gevulde kaart"},e_flat_no_backgr:{en:"Flat / no background",nl:"Vlak / geen achtergrond"},e_slider_size:{en:"Slider size",nl:"Grootte schuifregelaar"},e_tile_backgr:{en:"Tile background",nl:"Tegelachtergrond"},e_conten_color_on:{en:"Content color on it",nl:"Inhoudskleur erop"},e_active_track_handle:{en:"Active track & handle",nl:"Actieve baan & knop"},e_inacti_track:{en:"Inactive track",nl:"Inactieve baan"},e_hide_stop_indica:{en:"Hide the stop indicators",nl:"Stopindicatoren verbergen"},e_small_m3_dots:{en:"The small M3 dots at each end of the track. Shown by default.",nl:"De kleine M3-stippen aan de uiteinden van de baan. Standaard zichtbaar."},e_header_icon:{en:"Header icon",nl:"Kopicoon"},e_entiti_rows:{en:"Entities (rows)",nl:"Entiteiten (rijen)"},e_surface:{en:"Surface",nl:"Oppervlak"},e_tonal_fills_card:{en:"Tonal gives the whole card a background color.",nl:"Tonal geeft de hele kaart een achtergrondkleur."},e_card_surfac:{en:"Card surface",nl:"Kaartoppervlak"},e_tonal_contai:{en:"Tonal container",nl:"Tonale container"},e_contai_defaul_primar:{en:"Container (default primary container)",nl:"Container (standaard primary container)"},e_pick_contai_role:{en:'A color with "container" in its name also sets a fitting text color.',nl:'Een kleur met "container" in de naam geeft ook een passende tekstkleur.'},e_text_on_contai:{en:"Text on the container",nl:"Tekst op de container"},e_lock_option:{en:"Lock (optional)",nl:"Slot (optioneel)"},e_leave_empty_run:{en:"Empty: the card controls nothing, for example to try it.",nl:"Leeg: de kaart bedient niets, bijvoorbeeld om te proberen."},e_unlatc_servic:{en:"Unlatch service",nl:"Service om te openen"},e_open_for_strike:{en:"Open also pulls the latch, so the door opens.",nl:"Open trekt ook de klink, zodat de deur opengaat."},e_unlock_lock_unlock:{en:"Unlock (lock.unlock)",nl:"Ontgrendelen (lock.unlock)"},e_open_lock_open:{en:"Open (lock.open)",nl:"Openen (lock.open)"},e_slide_handle_across:{en:"Slide the handle across",nl:"De knop overschuiven"},e_show_morphi_lock:{en:"Show the morphing lock shape",nl:"Vervormend slotsymbool tonen"},e_open_button:{en:"Open button",nl:"Openknop"},e_open_action:{en:"Open action",nl:"Openactie"},e_separa_extra_action:{en:"An extra button that works only when the lock is unlocked. Empty: no button.",nl:"Een extra knop die alleen werkt als het slot ontgrendeld is. Leeg: geen knop."},e_icon_defaul_door:{en:'Icon (default "door-open")',nl:'Icoon (standaard "door-open")'},e_label_defaul_open:{en:'Label (default "Open")',nl:'Label (standaard "Openen")'},e_state_means_locked:{en:"State that means locked",nl:"Status die vergrendeld betekent"},e_defaul_locked_for:{en:'Empty: "locked" for a lock, "off" for a switch.',nl:'Leeg: "locked" voor een slot, "off" voor een schakelaar.'},e_give_up_waitin3:{en:"Give up waiting for the lock after (ms, default 10000)",nl:"Stop met wachten op het slot na (ms, standaard 10000)"},e_start_out_locked:{en:"Start out locked",nl:"Vergrendeld starten"},e_labels:{en:"Labels",nl:"Labels"},e_while_locked_defaul:{en:'While locked (default "Hold to unlock")',nl:'Indien vergrendeld (standaard "Houd vast om te ontgrendelen")'},e_while_unlock_defaul:{en:'While unlocked (default "Hold to lock")',nl:'Indien ontgrendeld (standaard "Houd vast om te vergrendelen")'},e_while_locked_defaul2:{en:'While locked (default "Slide to unlock")',nl:'Indien vergrendeld (standaard "Schuif om te ontgrendelen")'},e_while_unlock_defaul2:{en:'While unlocked (default "Slide to lock")',nl:'Indien ontgrendeld (standaard "Schuif om te vergrendelen")'},e_while_lockin_defaul:{en:'While locking (default "Locking…")',nl:'Tijdens vergrendelen (standaard "Vergrendelen…")'},e_while_unlock_defaul3:{en:'While unlocking (default "Unlocking…")',nl:'Tijdens ontgrendelen (standaard "Ontgrendelen…")'},e_when_jammed_defaul:{en:"Text when jammed",nl:"Tekst indien geblokkeerd"},e_self_contai_note:{en:'Self-contained note (default "Demo · no entity")',nl:'Notitie zonder entiteit (standaard "Demo · geen entiteit")'},e_backgr_while_unlock:{en:"Background while unlocked",nl:"Achtergrond indien ontgrendeld"},e_text_while_unlock:{en:"Text while unlocked",nl:"Tekst indien ontgrendeld"},e_backgr_while_locked:{en:"Background while locked",nl:"Achtergrond indien vergrendeld"},e_text_while_locked:{en:"Text while locked",nl:"Tekst indien vergrendeld"},e_accent_locked_glyph:{en:"Accent (locked glyph and handle)",nl:"Accent (slotsymbool en knop)"},e_ink_on_accent2:{en:"Ink on the accent",nl:"Inkt op het accent"},e_icon_while_locked:{en:"Icon while locked",nl:"Icoon indien vergrendeld"},e_icon_while_unlock:{en:"Icon while unlocked",nl:"Icoon indien ontgrendeld"},e_icon_while_litera:{en:'Icon while literally open (default "door-open")',nl:'Icoon indien echt open (standaard "door-open")'},e_rides_on_top:{en:"Changes only the icon. The color stays that of unlocked.",nl:"Wijzigt alleen het icoon. De kleur blijft die van ontgrendeld."},e_backgr_while_jammed:{en:"Background while jammed (default error container)",nl:"Achtergrond indien geblokkeerd (standaard error container)"},e_text_while_jammed:{en:"Text while jammed",nl:"Tekst indien geblokkeerd"},e_icon_while_jammed:{en:'Icon while jammed (default "warning")',nl:'Icoon indien geblokkeerd (standaard "warning")'},e_defaul_source_title:{en:"Default (source, title, stations + volume)",nl:"Standaard (bron, titel, zenders + volume)"},e_kiosk_chip_statio:{en:"Kiosk (chip + stations button)",nl:"Kiosk (chip + zenderknop)"},e_zone_name_defaul:{en:"Zone name (defaults to the friendly name)",nl:"Zonenaam (standaard de entiteitsnaam)"},e_source_button:{en:"Source button",nl:"Bronknop"},e_volume_ring:{en:"Volume ring",nl:"Volumering"},e_power_menu_per:{en:"Power (menu per zone)",nl:"Aan/uit (menu per zone)"},e_statio_logos_fill:{en:"Station logos fill their tile",nl:"Zenderlogo's vullen hun tegel"},e_power_menu:{en:"Power menu",nl:"Aan/uit-menu"},ed_power_menu_items:{en:"Rows of the power menu (empty: this player)",nl:"Rijen van het aan/uit-menu (leeg: deze speler)"},ed_menu_items:{en:"Rows",nl:"Rijen"},ed_menu_item_type:{en:"Row",nl:"Rij"},ed_menu_switch:{en:"Switch",nl:"Schakelaar"},ed_menu_divider:{en:"Divider",nl:"Scheidingslijn"},ed_menu_all:{en:"All off / All on",nl:"Alles uit / Alles aan"},ed_menu_entity:{en:"Entity (player, switch, toggle, light)",nl:"Entiteit (speler, schakelaar, toggle, lamp)"},ed_menu_in_all:{en:"Included in All off / All on",nl:"Doet mee met Alles uit / Alles aan"},ed_menu_mode:{en:"Menu",nl:"Menu"},ed_menu_mode_select:{en:"Pick a value (select entity)",nl:"Waarde kiezen (selectie-entiteit)"},ed_menu_mode_list:{en:"Button with switches",nl:"Knop met schakelaars"},ed_menu_button_label:{en:"Button label (for screen readers)",nl:"Knoplabel (voor schermlezers)"},ed_menu_icon_color:{en:"Icon colour",nl:"Icoonkleur"},ed_menu_color_error:{en:"Red (power)",nl:"Rood (aan/uit)"},e_eyebro_above_chosen:{en:"Eyebrow above the chosen moment",nl:"Bovenregel boven het gekozen moment"},e_what_being_schedu:{en:'What you plan, for example "Start cleaning".',nl:'Wat je plant, bijvoorbeeld "Start met poetsen".'},e_card_purpose:{en:"What is this card for?",nl:"Waarvoor dient deze kaart?"},e_card_purpose_helper:{en:"One moment runs your actions once. Date and time only saves the moment in a helper.",nl:"Eén moment start je acties één keer. Datum en tijd bewaart alleen het moment in een helper."},e_purpose_moment:{en:"Run once",nl:"Eén keer uitvoeren"},e_purpose_datetime:{en:"Set date and time",nl:"Datum en tijd instellen"},e_datetime_entity:{en:"Date & time helper",nl:"Datum- en tijdhelper"},e_datetime_entity_helper:{en:"A date and time helper. A moment in the past counts as not set.",nl:"Een helper voor datum en tijd. Een moment in het verleden telt als niet ingesteld."},e_inline_collap_strip:{en:"Own action, closed",nl:"Eigen actie, gesloten"},e_sheet_always_open:{en:"Own action, always open",nl:"Eigen actie, altijd open"},e_moment_name_helper:{en:'Shown on the card, e.g. "I\'m arriving home".',nl:'Staat op de kaart, bv. "Ik kom thuis".'},e_moment_steps:{en:"What happens",nl:"Wat er gebeurt"},e_plan_steps:{en:"Steps",nl:"Stappen"},e_step_when:{en:"When",nl:"Wanneer"},e_step_at:{en:"At the moment itself",nl:"Op het moment zelf"},e_step_before:{en:"Before the moment",nl:"Voor het moment"},e_step_after:{en:"After the moment",nl:"Na het moment"},e_step_offset:{en:"How long before or after",nl:"Hoe lang ervoor of erna"},e_step_name:{en:"Name (optional)",nl:"Naam (optioneel)"},e_optional:{en:"Optional",nl:"Optioneel"},e_quick_picks:{en:"Quick picks",nl:"Snelkeuzes"},e_presets:{en:"Quick-pick chips",nl:"Snelkeuzeknoppen"},e_presets_builtin:{en:"None added: the built-in six",nl:"Geen toegevoegd: de ingebouwde zes"},e_preset_kind:{en:"Kind",nl:"Soort"},e_preset_in:{en:"A while from now",nl:"Over een tijdje"},e_preset_at:{en:"At a clock time",nl:"Op een kloktijd"},e_preset_in_value:{en:"How long from now",nl:"Hoe lang vanaf nu"},e_preset_at_value:{en:"Time",nl:"Tijdstip"},e_preset_day:{en:"Day",nl:"Dag"},e_preset_next:{en:"First time it comes round",nl:"Eerstvolgende keer"},e_preset_in_days:{en:"In {n} days",nl:"Over {n} dagen"},e_preset_action:{en:"Own action for this chip (optional)",nl:"Eigen actie voor deze knop (optioneel)"},e_triggers_builtin:{en:"None added: the built-in four (a demo)",nl:"Geen toegevoegd: de ingebouwde vier (een demo)"},e_trigger_sub:{en:"Sub-line",nl:"Subregel"},e_trigger_action:{en:"Action when chosen",nl:"Actie bij kiezen"},e_target_actions:{en:"Actions to choose from (none: on/off)",nl:"Acties om uit te kiezen (geen: aan/uit)"},e_window:{en:"Recurring window",nl:"Terugkerend venster"},e_manage_list_add:{en:"List of schedules",nl:"Lijst met schema's"},e_strip_title_when:{en:"Strip title when nothing is set",nl:"Titel van de strook als niets ingesteld is"},e_strip_sub_line:{en:"Strip sub-line when nothing is set",nl:"Subregel van de strook als niets ingesteld is"},e_on_confir:{en:"On confirm",nl:"Bij bevestigen"},e_use_dateti_date:{en:"Use $datetime, $date, $time, $duration, $weekdays, $repeat, $trigger, $label in the data.",nl:"Gebruik $datetime, $date, $time, $duration, $weekdays, $repeat, $trigger, $label in de data."},e_on_confir_trigge:{en:"On confirm, trigger tab",nl:"Bij bevestigen, triggertab"},e_falls_back_confir:{en:"Falls back to the confirm action when unset.",nl:"Leeg = de bevestigingsactie."},e_how_dismis_modal:{en:"How to dismiss the modal",nl:"Hoe het modale venster te sluiten"},e_sheet_presen_only:{en:"Sheet presentation only. Defaults to browser_mod.close_popup.",nl:"Enkel voor bladweergave. Standaard browser_mod.close_popup."},e_schedu_people_may:{en:"Schedules people may create",nl:"Planningen die mensen mogen maken"},e_recurr_start_end:{en:"Recurring start and end",nl:"Terugkerend begin en einde"},e_one_time_action:{en:"One-time action",nl:"Eenmalige actie"},e_multi_step_plan:{en:"Multi-step plan",nl:"Meerstapsplan"},e_schedu_group:{en:"Schedule group",nl:"Planningsgroep"},e_friend_intern_tag:{en:"A friendly internal tag used to keep this page's schedules together, for example materia_house_plans.",nl:"Een interne tag die de planningen van deze pagina bijeenhoudt, bv. materia_house_plans."},e_multi_step_plans:{en:"Multi-step plans",nl:"Meerstapsplannen"},e_open_schedu_editor:{en:"Open schedule editor",nl:"Planningseditor openen"},e_popup_keeps_dashbo:{en:"A pop-up needs Browser Mod.",nl:"Een pop-up heeft Browser Mod nodig."},e_popup:{en:"Popup",nl:"Pop-up"},e_expand_inline:{en:"Expand inline",nl:"Inline uitklappen"},e_device_friend_action:{en:"Devices and friendly actions",nl:"Toestellen en eenvoudige acties"},e_additi_schedu_entiti:{en:"Additional schedule entities",nl:"Extra planningsentiteiten"},e_option_explic_switch:{en:"Optional explicit switch.schedule_* list, for schedules that cannot be discovered through their target device.",nl:"Optionele expliciete switch.schedule_*-lijst, voor planningen die niet via hun toestel te vinden zijn."},e_schedu_entity:{en:"Scheduler entity",nl:"Scheduler-entiteit"},e_switch_schedu_entity:{en:"A schedule of the Scheduler integration.",nl:"Een schema van de Scheduler-integratie."},e_start_stop_window:{en:"Start+stop window without a scheduler entity",nl:"Start+stop-venster zonder Scheduler-entiteit"},e_for_drivin_custom:{en:"For driving a custom confirm_action with $start/$stop/$weekdays/$actions instead of binding to Scheduler.",nl:"Om een eigen confirm_action met $start/$stop/$weekdays/$actions te sturen i.p.v. Scheduler."},e_start_action:{en:"Start actions",nl:"Startacties"},e_end_action:{en:"End actions (none: on/off reversed)",nl:"Eindacties (geen: aan/uit omgekeerd)"},e_triggers:{en:"Triggers",nl:"Triggers"},e_show_when_tab:{en:'Show the "When…" tab',nl:'Tab "Wanneer…" tonen'},e_disabl_for_straig:{en:"Disable this for a straightforward clock-only scheduler.",nl:"Zet uit voor een eenvoudige planner met enkel de klok."},e_non_clock_trigge:{en:"Non-clock triggers",nl:"Triggers zonder klok"},e_eyebro_above_option:{en:"Eyebrow above the option name",nl:"Bovenregel boven de optienaam"},e_hero_filled_statem:{en:"Large: the main part of the page. Small: beside another large card.",nl:"Groot: het hoofddeel van de pagina. Klein: naast een andere grote kaart."},e_sideki_quiet_peer2:{en:"Small",nl:"Klein"},e_show_decora_shape:{en:"Show the decorative shape",nl:"Decoratieve vorm tonen"},e_block_backgr:{en:"Block background",nl:"Blokachtergrond"},e_block_text:{en:"Block text",nl:"Bloktekst"},e_alerts:{en:"Alerts",nl:"Meldingen"},e_alert_recolo_whole:{en:"An alert recolours the whole block",nl:"Een melding kleurt het hele blok"},e_name_big_title:{en:"Name (the big title when chosen)",nl:"Naam (de grote titel indien gekozen)"},e_pill_label_defaul:{en:"Pill label (defaults to the name)",nl:"Pillabel (standaard de naam)"},e_select_option_value:{en:"Select option value",nl:"Waarde van de optie"},e_one_line_conseq:{en:"One line of consequence",nl:"Eén regel over het gevolg"},e_icon_shown_when:{en:"Icon (shown when there is no route glyph)",nl:"Icoon (getoond zonder routesymbool)"},e_action_overri_select:{en:"Action (overrides selecting the option)",nl:"Actie (vervangt het kiezen van de optie)"},e_name:{en:"Name",nl:"Naam"},e_tabs:{en:"Tabs",nl:"Tabbladen"},e_entity_holdin_select3:{en:"Entity holding the selected tab (optional)",nl:"Entiteit met het gekozen tabblad (optioneel)"},e_leave_empty_for:{en:"Empty: each device keeps its own tab. With an entity all devices share it.",nl:"Leeg: elk toestel houdt zijn eigen tabblad. Met een entiteit delen alle toestellen het."},e_vertic_rail_off:{en:"Vertical rail (off = horizontal tab bar)",nl:"Verticale rail (uit = horizontale tabbalk)"},e_value_entity_state:{en:"Value (the entity state this tab means)",nl:"Waarde (de status die dit tabblad betekent)"},e_action_overri_select2:{en:"Action (overrides selecting the tab)",nl:"Actie (vervangt het kiezen van het tabblad)"},e_player_rings_active:{en:"Player (rings the active tile)",nl:"Speler (omcirkelt de actieve tegel)"},e_time:{en:"Time",nl:"Tijd"},e_step_in_second:{en:"Step in seconds",nl:"Stap in seconden"},e_name_switch_label:{en:"Name (switch label, accessible name)",nl:"Naam (label van de schakelaar, toegankelijke naam)"},e_text_when_on:{en:"Text when on",nl:"Tekst indien aan"},e_text_when_off:{en:"Text when off",nl:"Tekst indien uit"},e_chip:{en:"Chip",nl:"Chip"},e_label_switch:{en:"Label and switch",nl:"Label en schakelaar"},e_brand_profil:{en:"Brand profile",nl:"Merkprofiel"},e_generi_other:{en:"Generic / other",nl:"Algemeen / ander"},e_entity_overri:{en:"Entity overrides",nl:"Entiteiten overschrijven"},e_status_work_mode:{en:"Status / work mode",nl:"Status / werkmodus"},e_cleani_progre:{en:"Cleaning progress (%)",nl:"Poetsvoortgang (%)"},e_battery:{en:"Battery",nl:"Batterij"},e_curren_room:{en:"Current room",nl:"Huidige kamer"},e_elapse_cleani_time:{en:"Elapsed cleaning time",nl:"Verstreken poetstijd"},e_mop_drying:{en:"Mop drying",nl:"Dweil drogen"},e_last_clean_finish:{en:"Last clean finished",nl:"Laatste beurt klaar"},e_warn_when_consum:{en:"Warn when a consumable has this many hours left (default 1)",nl:"Waarschuwen als een verbruiksdeel zoveel uren over heeft (standaard 1)"},e_warn_when_lifesp:{en:"Warn when a % lifespan drops to (default 5)",nl:"Waarschuwen als de levensduur in % zakt tot (standaard 5)"},e_label_at_full:{en:'Label at a full battery (default "Docked")',nl:'Label bij volle batterij (standaard "In het dokstation")'},e_drying_sub_line:{en:'Drying sub-line (default "Drying the mop")',nl:'Subregel bij drogen (standaard "De mop droogt")'},e_error_colour_whole:{en:"Color the whole card on an error",nl:"Hele kaart kleuren bij een fout"},e_hero_owns_panel2:{en:"Large: the main part of the page. Small: beside another large card.",nl:"Groot: het hoofddeel van de pagina. Klein: naast een andere grote kaart."},e_backgr_while_workin:{en:"Background while working",nl:"Achtergrond tijdens werken"},e_text_while_workin:{en:"Text while working",nl:"Tekst tijdens werken"},e_player_empty_art:{en:"Player (empty: the art scope's)",nl:"Speler (leeg: die van de art scope)"},e_knob:{en:"Knob",nl:"Draaiknop"},e_arc:{en:"Arc",nl:"Boog"},e_tap_vertic_slider:{en:"Tap (vertical slider)",nl:"Tik (verticale schuifregelaar)"},e_narrow_column:{en:"Narrow column",nl:"Smalle kolom"},e_show_name:{en:"Show the name",nl:"Naam tonen"},e_show_temper:{en:"Show temperature",nl:"Temperatuur tonen"},e_temper_sensor_option:{en:"Temperature sensor (optional)",nl:"Temperatuursensor (optioneel)"},e_high_low:{en:"High / low",nl:"Hoog / laag"},e_pollen_worst_specie:{en:"Pollen (worst species)",nl:"Pollen (ergste soort)"},e_real_temper_sensor:{en:"Real temperature sensor (optional)",nl:"Echte temperatuursensor (optioneel)"},e_subtit_metric_condit:{en:"Subtitle metrics (condition always owns the top line)",nl:"Metingen in de ondertitel (de toestand staat altijd bovenaan)"},e_sort_metric_worst:{en:"Sort metrics worst-first",nl:"Metingen sorteren, ergste eerst"},e_max_metric_on:{en:"Max metrics on the subtitle line",nl:"Max. metingen op de ondertitelregel"},e_show_metric_icons:{en:"Show metric icons",nl:"Iconen bij metingen tonen"},e_pollen_sensor_for:{en:"Pollen sensors (for the pollen metric)",nl:"Pollensensoren (voor de pollenmeting)"},e_aqi_sensor_for:{en:"AQI sensor (for the air-quality metric)",nl:"AQI-sensor (voor de luchtkwaliteit)"},e_alert_text_templa:{en:"Alert text / template (takes over top line)",nl:"Meldingstekst / template (neemt de bovenregel over)"},e_background:{en:"Background",nl:"Achtergrond"},e_add_metric_priori:{en:"Add metric to priority",nl:"Meting aan voorrang toevoegen"},e_feels_like_sensor:{en:"Feels-like sensor (optional)",nl:"Gevoelstemperatuursensor (optioneel)"},e_show_condit_text:{en:"Show condition text",nl:"Toestandstekst tonen"},e_show_condit_glyph:{en:"Show condition glyph",nl:"Toestandssymbool tonen"},e_show_feels_like:{en:"Show feels-like",nl:"Gevoelstemperatuur tonen"},e_night_day:{en:"Night / Day",nl:"Nacht / dag"},e_show_night_day:{en:"Show night / day range",nl:"Nacht- / dagbereik tonen"},e_low_sensor_option:{en:"Low sensor (optional)",nl:"Sensor laag (optioneel)"},e_high_sensor_option:{en:"High sensor (optional)",nl:"Sensor hoog (optioneel)"},e_night_label:{en:"Night label",nl:"Label nacht"},e_day_label:{en:"Day label",nl:"Label dag"},e_weathe_entity:{en:"Weather entity",nl:"Weerentiteit"},e_sensor_overri_option:{en:"Sensor override (optional)",nl:"Andere sensor (optioneel)"},e_header_icon_overri:{en:"Header icon (overrides default)",nl:"Kopicoon (vervangt standaard)"},e_unit_conver_from:{en:"Unit (converts from the source)",nl:"Eenheid (omgerekend vanuit de bron)"},e_knots:{en:"knots",nl:"knopen"},e_bearin_sensor_option:{en:"Bearing sensor (optional)",nl:"Windrichtingsensor (optioneel)"},e_from_label:{en:'"From" label',nl:'Label "Uit"'},e_dew_point_sensor:{en:"Dew point sensor (optional)",nl:"Dauwpuntsensor (optioneel)"},e_dew_point_label:{en:"Dew point label",nl:"Label dauwpunt"},e_gauge_min:{en:"Gauge min",nl:"Meter min"},e_gauge_max:{en:"Gauge max",nl:"Meter max"},e_subtit_when_rainin:{en:"Subtitle when raining",nl:"Ondertitel bij regen"},e_none_expect_label:{en:'"None expected" label',nl:'Label "Niets verwacht"'},e_sun_entity:{en:"Sun entity",nl:"Zonentiteit"},e_moon_phase_sensor2:{en:"Moon phase sensor (built-in Moon integration)",nl:"Maanfasesensor (ingebouwde Moon-integratie)"},e_pollen_sensor:{en:"Pollen sensors",nl:"Pollensensoren"},e_variant:{en:"Variant",nl:"Variant"},e_gauges_wide:{en:"Gauges (wide)",nl:"Meters (breed)"},e_small_dot_list:{en:"Small (dot list)",nl:"Klein (stippenlijst)"},e_max_specie_shown:{en:"Max species shown (worst first)",nl:"Max. getoonde soorten (ergste eerst)"},e_hide_specie_at:{en:"Hide species at 'none'",nl:"Soorten verbergen bij 'none'"},e_scale_max_for:{en:"Scale max for numeric sensors (default 4)",nl:"Schaal max voor numerieke sensoren (standaard 4)"},e_shape_color:{en:"Shape color",nl:"Vormkleur"},e_custom_icon_overri:{en:"Custom icon (overrides the colored glyph)",nl:"Eigen icoon (vervangt het gekleurde symbool)"},e_min_max:{en:"Min / Max",nl:"Min / max"},e_show_min_max:{en:"Show min / max",nl:"Min / max tonen"},e_size_10_fill:{en:"Size (10 = fill)",nl:"Grootte (10 = vullen)"},e_text_temper:{en:"Text / temperature",nl:"Tekst / temperatuur"},e_min_max_color:{en:"Min / max color",nl:"Kleur min / max"},e_primary:{en:"Primary",nl:"Primair"},e_secondary:{en:"Secondary",nl:"Secundair"},e_tertiary:{en:"Tertiary",nl:"Tertiair"},e_primar_contai:{en:"Primary Container",nl:"Primaire container"},e_second_contai:{en:"Secondary Container",nl:"Secundaire container"},e_tertia_contai:{en:"Tertiary Container",nl:"Tertiaire container"},e_error_contai:{en:"Error Container",nl:"Foutcontainer"},e_device_contai:{en:"Device Container",nl:"Toestelcontainer"},e_primar_state:{en:"Primary State",nl:"Primaire status"},e_second_state:{en:"Secondary State",nl:"Secundaire status"},e_tertia_state:{en:"Tertiary State",nl:"Tertiaire status"},e_error_state:{en:"Error State",nl:"Foutstatus"},e_device_state:{en:"Device State",nl:"Toestelstatus"},e_asymme_corner_rise:{en:"The asymmetric corners rise to the right; the mirrored one makes a facing pair.",nl:"De asymmetrische hoeken stijgen naar rechts; de gespiegelde vormt een paar."},e_asymme_corner:{en:"Asymmetric corners",nl:"Asymmetrische hoeken"},e_asymme_corner_mirror:{en:"Different corners, mirrored",nl:"Verschillende hoeken, gespiegeld"},e_second_line:{en:"Secondary line",nl:"Tweede regel"},e_one_quiet_line:{en:"Text under the name. Empty: the state.",nl:"Tekst onder de naam. Leeg: de status."},e_state:{en:"State",nl:"Status"},e_also_active_while:{en:"Also active while (optional)",nl:"Ook actief tijdens (optioneel)"},e_script_automa_timer:{en:"The badge is also active while this entity is on.",nl:"De badge is ook actief zolang deze entiteit aan is."},e_text_icon:{en:"Text / icon",nl:"Tekst / icoon"},e_hold_delibe_by:{en:"Good for an action that must not start by accident.",nl:"Goed voor een actie die niet per ongeluk mag starten."},e_button:{en:"Button",nl:"Knop"},e_elevated:{en:"Elevated",nl:"Verhoogd"},e_filled:{en:"Filled",nl:"Gevuld"},e_tonal:{en:"Tonal",nl:"Tonaal"},e_outlined:{en:"Outlined",nl:"Omlijnd"},e_text:{en:"Text",nl:"Tekst"},e_color_role:{en:"Color role",nl:"Kleurrol"},e_unset_each_varian:{en:"Unset = each variant's spec default (filled → primary, tonal → secondary).",nl:"Leeg = standaard per variant (gevuld → primary, tonaal → secondary)."},e_round_pill:{en:"Round (pill)",nl:"Rond (pil)"},e_square:{en:"Square",nl:"Vierkant"},e_active_state:{en:"Active state",nl:"Actieve status"},e_state_s_consid:{en:"State(s) considered active (defaults by domain)",nl:"Status(sen) die als actief gelden (standaard per domein)"},e_morph_shape_when:{en:"Morph shape when active",nl:"Vorm veranderen indien actief"},e_varian_when_active:{en:"Variant when active",nl:"Variant indien actief"},e_defaul_action:{en:"Default action",nl:"Standaardactie"},e_use_defaul_for:{en:"Use 'default' for the fallback",nl:"Gebruik 'default' als terugval"},e_height_defaul_88:{en:"Height (default 88 px)",nl:"Hoogte (standaard 88 px)"},e_configuratio:{en:"Configuration",nl:"Configuratie"},e_connec_segmen_entity:{en:"Connected (segmented, entity-driven)",nl:"Verbonden (gesegmenteerd, via entiteit)"},e_standa_spaced_row:{en:"Standard (spaced row of buttons)",nl:"Standaard (rij losse knoppen)"},e_media_transp_prev:{en:"Media transport (prev / play / next)",nl:"Mediabediening (vorige / afspelen / volgende)"},e_media_toolba_shuffl:{en:"Media toolbar (shuffle / repeat / volume)",nl:"Mediawerkbalk (shuffle / herhalen / volume)"},e_color_preset:{en:"Color preset",nl:"Kleurvoorkeuze"},e_size_applie_whole:{en:"Size (applies to the whole group)",nl:"Grootte (voor de hele groep)"},e_multi_select:{en:"Multi-select",nl:"Meervoudige keuze"},e_max_column:{en:"Max columns",nl:"Max. kolommen"},e_active_color:{en:"Active color",nl:"Actieve kleur"},e_active_text_color:{en:"Active text color",nl:"Actieve tekstkleur"},e_entity_option_button:{en:"Entity",nl:"Entiteit"},e_value_state_active:{en:"Value (state that = active; blank = on/truthy)",nl:"Waarde (status = actief; leeg = aan/waar)"},e_active_templa_overri:{en:"Active template (overrides everything, e.g. attribute logic)",nl:"Actieve template (vervangt alles, bv. attribuutlogica)"},e_entity_option_drives:{en:"Entity",nl:"Entiteit"},e_wide_stretc_share:{en:"Wide (stretch to share the row)",nl:"Breed (rekt om de rij te delen)"},e_action_checke:{en:"Action (checked)",nl:"Actie (aangevinkt)"},e_action_unchec:{en:"Action (unchecked)",nl:"Actie (niet aangevinkt)"},e_clock:{en:"Clock",nl:"Klok"},e_cardin_12_3:{en:"Cardinal (12 · 3 · 6 · 9)",nl:"Hoofdstanden (12 · 3 · 6 · 9)"},e_all_1_12:{en:"All (1–12)",nl:"Alle (1–12)"},e_hour_dots:{en:"Hour dots",nl:"Uurstippen"},e_second_hand_as:{en:"Second hand as rim dot",nl:"Secondewijzer als stip op de rand"},e_smooth_second_hand:{en:"Smooth second hand",nl:"Vloeiende secondewijzer"},e_cookie_face_12:{en:"Cookie face (12-sided)",nl:"Koekjeswijzerplaat (12 kanten)"},e_digita_readou_hh:{en:"Digital readout (HH/MM behind hands)",nl:"Digitale tijd (UU/MM achter de wijzers)"},e_show_date:{en:"Show date",nl:"Datum tonen"},e_hand_thickn:{en:"Hand thickness",nl:"Wijzerdikte"},e_face:{en:"Face",nl:"Wijzerplaat"},e_numbers:{en:"Numbers",nl:"Cijfers"},e_hands:{en:"Hands",nl:"Wijzers"},e_second_hand:{en:"Second hand",nl:"Secondewijzer"},e_defaul_entity_s2:{en:"Defaults to the entity's album art",nl:"Standaard de albumhoes van de entiteit"},e_shown_when_there:{en:"Shown when there's no art",nl:"Getoond als er geen hoes is"},e_defaul_centre_editor:{en:"Default (centred, editorial)",nl:"Standaard (gecentreerd, redactioneel)"},e_player_expres_now:{en:"Player (expressive now playing)",nl:"Speler (expressief nu aan het spelen)"},e_art_size_auto:{en:"Art size (auto, fill or px)",nl:"Hoesgrootte (auto, vullen of px)"},e_auto_fits_space:{en:"Auto (fits the space the player has)",nl:"Auto (past in de beschikbare ruimte)"},e_fill_width:{en:"Fill the width",nl:"Breedte vullen"},e_larges_art_size:{en:"Largest art size, auto / fill (px, default 420)",nl:"Grootste hoesgrootte bij auto / vullen (px, standaard 420)"},e_title_row_player:{en:"Title row (player)",nl:"Titelrij (speler)"},e_app_chip_player:{en:"App chip (player)",nl:"App-chip (speler)"},e_live_radio_logo:{en:"Live radio logo on white (player)",nl:"Radiologo op wit (speler)"},e_default:{en:"Default",nl:"Standaard"},e_player_handle_drag:{en:"Media player",nl:"Mediaspeler"},e_live_stream:{en:"Live stream",nl:"Livestream"},e_keep_track_full:{en:"Shows a full bar with ∞ for a live stream.",nl:"Toont een volle balk met ∞ voor een livestream."},e_wave_color:{en:"Wave color",nl:"Golfkleur"},e_player_in_art:{en:"Player (in an art scope: the scope's)",nl:"Speler (in een art scope: die van de scope)"},e_cycle_tap_next:{en:"Cycle (tap: next source)",nl:"Doorlopen (tik: volgende bron)"},e_menu_pick_from:{en:"Menu (pick from a list)",nl:"Menu (kies uit een lijst)"},e_auto_flips_fit:{en:"Auto (flips to fit the viewport)",nl:"Auto (draait om te passen)"},e_below:{en:"Below",nl:"Onder"},e_above:{en:"Above",nl:"Boven"},e_substate:{en:"Substate",nl:"Substatus"},e_substa_text_templa:{en:"Substate text / template",nl:"Substatustekst / template"},e_from_entity:{en:"…or from entity",nl:"…of uit een entiteit"},e_entity_attrib_option:{en:"Entity attribute (optional)",nl:"Attribuut van de entiteit (optioneel)"},e_separator:{en:"Separator",nl:"Scheidingsteken"},e_dot:{en:"Dot •",nl:"Punt •"},e_dash:{en:"Dash –",nl:"Streepje –"},e_slash:{en:"Slash /",nl:"Schuine streep /"},e_menu_style:{en:"Menu style",nl:"Menustijl"},e_surfac_classi:{en:"Surface (classic)",nl:"Oppervlak (klassiek)"},e_expres_contai_tone:{en:"Expressive (container tone, trailing icons)",nl:"Expressief (containertint, iconen achteraan)"},e_menu_panel_color:{en:"Menu panel color (expressive)",nl:"Kleur menupaneel (expressief)"},e_menu_text_color:{en:"Menu text color (expressive)",nl:"Tekstkleur menu (expressief)"},e_color:{en:"Color",nl:"Kleur"},e_defaul_48_px:{en:"Default (48 px)",nl:"Standaard (48 px)"},e_kiosk_44_px:{en:"Kiosk (44 px)",nl:"Kiosk (44 px)"},e_leadin_button:{en:"Leading button",nl:"Knop vooraan"},e_extra_small:{en:"Extra small",nl:"Extra klein"},e_small:{en:"Small",nl:"Klein"},e_medium:{en:"Medium",nl:"Middel"},e_large:{en:"Large",nl:"Groot"},e_extra_large:{en:"Extra large",nl:"Extra groot"},e_disabl_when:{en:"Disabled when",nl:"Uitgeschakeld wanneer"},e_card_stays_visibl:{en:"Card stays visible but inert (38%) while ALL conditions match.",nl:"Kaart blijft zichtbaar maar inactief (38%) zolang ALLE voorwaarden kloppen."},e_icon:{en:"Icon",nl:"Icoon"},e_zone_n:{en:"Zone {n}",nl:"Zone {n}"},e_zones_note:{en:"Only for zones that are not found automatically. The card sorts the zones itself.",nl:"Alleen voor zones die niet automatisch gevonden worden. De kaart sorteert de zones zelf."},e_scroll_title:{en:"Scroll a title that doesn't fit",nl:"Te lange titel laten scrollen"},e_scope_live:{en:"Live stream",nl:"Live stream"},e_scope_live_help:{en:"Set this if the media player does not say that it plays radio.",nl:"Stel dit in als de mediaspeler niet meldt dat hij radio speelt."},e_player_colours:{en:"Player (colours, and the default for the cards inside)",nl:"Speler (kleuren, en standaard voor de kaarten erin)"},e_cards:{en:"Cards",nl:"Kaarten"},e_kiosk_cards_hint:{en:"Kiosk: the first card is the cover, the rest form the player column.",nl:"Kiosk: de eerste kaart is de hoes, de rest vormt de spelerkolom."},e_row_n:{en:"Row {n}",nl:"Rij {n}"},e_bars:{en:"Bars",nl:"Balken"},e_energy:{en:"Energy",nl:"Energie"},e_energy_grid:{en:"Grid power",nl:"Vermogen van het net"},e_energy_grid_help:{en:"Positive while you take power from the grid.",nl:"Positief terwijl je stroom van het net haalt."},e_energy_export:{en:"Power to the grid (optional)",nl:"Vermogen naar het net (optioneel)"},e_energy_export_help:{en:"Only if your meter has two sensors.",nl:"Alleen als je meter twee sensoren heeft."},e_energy_solar:{en:"Solar power (optional)",nl:"Zonne-energie (optioneel)"},e_energy_battery:{en:"Battery power (optional)",nl:"Vermogen van de batterij (optioneel)"},e_energy_battery_help:{en:"Positive while the battery gives power.",nl:"Positief terwijl de batterij stroom levert."},e_energy_car:{en:"Car charger power (optional)",nl:"Vermogen van de laadpaal (optioneel)"},e_energy_max:{en:"Power for a full bar",nl:"Vermogen voor een volle balk"},e_bars_add_bar:{en:"Add bar",nl:"Balk toevoegen"},e_bars_add_heading:{en:"Add heading",nl:"Kop toevoegen"},e_custom_subbuttons:{en:"Custom sub-buttons (overrides auto)",nl:"Eigen subknoppen (vervangt automatisch)"},e_button_n:{en:"Button {n}",nl:"Knop {n}"},e_items:{en:"Items",nl:"Items"},e_chips:{en:"Chips",nl:"Chips"},e_ranges:{en:"Ranges",nl:"Bereiken"},e_range_up_to:{en:"Up to (empty: no limit)",nl:"Tot en met (leeg: geen grens)"},e_options_from_entity:{en:"Options (empty: from the entity)",nl:"Opties (leeg: van de entiteit)"},e_no_background:{en:"No background",nl:"Geen achtergrond"},e_checked_all_values:{en:"Checked with all these values",nl:"Aangevinkt bij al deze waarden"},e_item_n:{en:"Item {n}",nl:"Item {n}"},e_sections_sub:{en:"Sections and menus below the mode group",nl:"Secties en menu's onder de modusgroep"},e_menu:{en:"Menu",nl:"Menu"},ed_cp_dial_size:{en:"Dial size",nl:"Grootte van de draaiknop"},ed_cp_section_mode:{en:"Sections open",nl:"Secties openen"},ed_cp_mode_fold:{en:"Folded out in the card",nl:"Uitgeklapt in de kaart"},ed_cp_mode_link:{en:"In a pop-up",nl:"In een pop-up"},e_section:{en:"Section",nl:"Sectie"},e_n_cards:{en:"{n} cards",nl:"{n} kaarten"},e_move_up:{en:"Move up",nl:"Omhoog"},e_move_down:{en:"Move down",nl:"Omlaag"},e_edit:{en:"Edit",nl:"Bewerken"},e_delete:{en:"Delete",nl:"Verwijderen"},e_add_section:{en:"Add section",nl:"Sectie toevoegen"},e_section_n:{en:"Section {n}",nl:"Sectie {n}"},e_cp_buttons:{en:"Buttons",nl:"Knoppen"},e_cp_buttons_row:{en:"Buttons (every option in sight)",nl:"Knoppen (elke optie zichtbaar)"},e_cp_buttons_max:{en:"At most {n}. With more, the row becomes a menu.",nl:"Hoogstens {n}. Bij meer wordt de rij een menu."},e_cp_compact:{en:"Compact: icons beside the text",nl:"Compact: iconen naast de tekst"},e_cp_entity:{en:"Entity (select / input_select / water_heater)",nl:"Entiteit (select / input_select / water_heater)"},e_cp_substate:{en:"Second line",nl:"Tweede regel"},e_manual_opts:{en:"Manual options (override the entity's)",nl:"Handmatige opties (vervangen die van de entiteit)"},e_value:{en:"Value",nl:"Waarde"},e_remove_option:{en:"Remove option",nl:"Optie verwijderen"},e_add_option:{en:"Add option",nl:"Optie toevoegen"},e_bar_actions:{en:"Bar actions (chips in the open bar)",nl:"Balkacties (chips in de open balk)"},e_remove_action:{en:"Remove action",nl:"Actie verwijderen"},e_add_action:{en:"Add action",nl:"Actie toevoegen"},e_cp_info:{en:"Text when closed",nl:"Tekst indien gesloten"},e_cp_info_entity:{en:"…or info from an entity's state",nl:"…of info uit de status van een entiteit"},e_card:{en:"Card",nl:"Kaart"},e_picker_na:{en:"The card picker is not available. Use the code editor.",nl:"De kaartkiezer is niet beschikbaar. Gebruik de code-editor."},e_name_tpl_default:{en:"Name / template (defaults to the friendly name)",nl:"Naam / template (standaard de entiteitsnaam)"},e_name_tpl:{en:"Name / template",nl:"Naam / template"},e_behind_chevron:{en:"Behind the chevron",nl:"Achter de chevron"},e_inside_hero:{en:"Inside the card",nl:"In de kaart"},e_inside_hero_hint:{en:"Controls at the bottom of the card, such as a slider or buttons.",nl:"Bediening onderaan de kaart, zoals een schuifregelaar of knoppen."},e_behind_chevron_hint:{en:"These cards show when you open the row.",nl:"Deze kaarten verschijnen als je de rij opent."},e_opt_jinja_headline:{en:"You can use {value} {min} {max} {unit} {percent}. Empty: the state.",nl:"Je kunt {value} {min} {max} {unit} {percent} gebruiken. Leeg: de status."},e_opt_jinja_footer:{en:"Optional Jinja or text. Uses the same placeholders as the headline.",nl:"Optioneel Jinja of tekst. Zelfde plaatshouders als de kop."},e_buttons:{en:"Buttons",nl:"Knoppen"},e_split:{en:"split",nl:"gesplitst"},e_menu_options:{en:"Menu options",nl:"Menuopties"},e_menu_options_hint:{en:"(adding one makes a split button)",nl:"(één toevoegen maakt er een gesplitste knop van)"},e_option_n:{en:"Option {n}",nl:"Optie {n}"},e_state_skips:{en:"State skips",nl:"Statusvervangingen"},e_state_skips_note:{en:'Shows one state as another, for example "unlocking" as "unlocked".',nl:'Toont een status als een andere, bijvoorbeeld "unlocking" als "unlocked".'},e_from_raw:{en:"From (raw state)",nl:"Van (ruwe status)"},e_to:{en:"To",nl:"Naar"},e_stations_label:{en:"Stations button label (default: translated)",nl:"Label van de zenderknop (standaard: vertaald)"},e_route_glyph_yaml:{en:"own icon",nl:"eigen icoon"},e_tab_n:{en:"Tab {n}",nl:"Tab {n}"},e_tab_cards:{en:"This tab's cards",nl:"Kaarten van dit tabblad"},e_logo:{en:"Logo",nl:"Logo"},e_cover:{en:"Cover",nl:"Hoes"},e_tiebreak:{en:"Tie-break priority (most important first)",nl:"Voorrang bij gelijkstand (belangrijkste eerst)"},e_action_mappings:{en:"Action mappings",nl:"Actiekoppelingen"},e_mapping_n:{en:"Mapping {n}",nl:"Koppeling {n}"},e_alignment:{en:"Alignment",nl:"Uitlijning"},e_centre:{en:"Centre",nl:"Midden"},e_left:{en:"Left",nl:"Links"},e_state_colors:{en:"State colors",nl:"Statuskleuren"},e_state_n:{en:"State {n}",nl:"Status {n}"},e_state_csv:{en:"State (comma-separated for multiple)",nl:"Status (komma's voor meerdere)"},e_add:{en:"Add",nl:"Toevoegen"},e_logo_url:{en:"Logo (URL, e.g. /local/radio/klara.png)",nl:"Logo (URL, bv. /local/radio/klara.png)"},e_own_buttons:{en:"Own buttons",nl:"Eigen knoppen"},e_default_auto:{en:"Default (automatic)",nl:"Standaard (automatisch)"},e_custom_more:{en:"Custom…",nl:"Aangepast…"},e_pal_colors:{en:"Colours",nl:"Kleuren"},e_pal_sun:{en:"Sun",nl:"Zon"},e_pal_yellow:{en:"Yellow",nl:"Geel"},e_pal_orange:{en:"Orange",nl:"Oranje"},e_pal_red:{en:"Red",nl:"Rood"},e_pal_maroon:{en:"Maroon",nl:"Kastanjebruin"},e_pal_purple:{en:"Purple",nl:"Paars"},e_pal_dark_ink:{en:"Dark text",nl:"Donkere tekst"},e_pal_moon:{en:"Moon",nl:"Maan"},e_pal_blue:{en:"Blue",nl:"Blauw"},e_pal_green:{en:"Green",nl:"Groen"},e_pal_cloud:{en:"Cloud",nl:"Wolk"},e_pal_cloud_dark:{en:"Dark cloud",nl:"Donkere wolk"},e_pal_snow:{en:"Snow",nl:"Sneeuw"},e_pal_theme:{en:"Theme",nl:"Thema"},e_pal_primary:{en:"Primary",nl:"Primair"},e_pal_primary_soft:{en:"Primary, soft",nl:"Primair, zacht"},e_pal_secondary:{en:"Secondary",nl:"Secundair"},e_pal_secondary_soft:{en:"Secondary, soft",nl:"Secundair, zacht"},e_pal_tertiary:{en:"Tertiary",nl:"Tertiair"},e_pal_tertiary_soft:{en:"Tertiary, soft",nl:"Tertiair, zacht"},e_pal_surface:{en:"Card surface",nl:"Kaartvlak"},e_pal_on_surface:{en:"Normal text",nl:"Gewone tekst"},e_pal_states:{en:"States",nl:"Statussen"},e_pal_light:{en:"Light on",nl:"Lamp aan"},e_pal_light_soft:{en:"Light on, soft",nl:"Lamp aan, zacht"},e_pal_light_ink:{en:"Text on light",nl:"Tekst op lamp"},e_pal_device:{en:"Device on",nl:"Apparaat aan"},e_pal_device_soft:{en:"Device on, soft",nl:"Apparaat aan, zacht"},e_pal_device_ink:{en:"Text on device",nl:"Tekst op apparaat"},e_pal_warning:{en:"Warning",nl:"Waarschuwing"},e_pal_warning_soft:{en:"Warning, soft",nl:"Waarschuwing, zacht"},e_pal_warning_ink:{en:"Text on warning",nl:"Tekst op waarschuwing"},e_pal_warning_soft_ink:{en:"Text on soft warning",nl:"Tekst op zachte waarschuwing"},e_pal_error:{en:"Error",nl:"Fout"},e_pal_error_soft:{en:"Error, soft",nl:"Fout, zacht"},e_pal_error_ink:{en:"Text on error",nl:"Tekst op fout"},e_pal_error_soft_ink:{en:"Text on soft error",nl:"Tekst op zachte fout"},e_pal_theme_error:{en:"Theme error",nl:"Themafout"},e_pal_theme_error_soft:{en:"Theme error, soft",nl:"Themafout, zacht"},e_pal_climate:{en:"Climate and water",nl:"Klimaat en water"},e_pal_heat:{en:"Heating",nl:"Verwarmen"},e_pal_heat_soft:{en:"Heating, soft",nl:"Verwarmen, zacht"},e_pal_heat_ink:{en:"Text on heating",nl:"Tekst op verwarmen"},e_pal_heat_accent:{en:"Heating, accent",nl:"Verwarmen, accent"},e_pal_cool:{en:"Cooling",nl:"Koelen"},e_pal_cool_soft:{en:"Cooling, soft",nl:"Koelen, zacht"},e_pal_cool_ink:{en:"Text on cooling",nl:"Tekst op koelen"},e_pal_cool_accent:{en:"Cooling, accent",nl:"Koelen, accent"},e_pal_auto:{en:"Automatic",nl:"Automatisch"},e_pal_auto_soft:{en:"Automatic, soft",nl:"Automatisch, zacht"},e_pal_auto_ink:{en:"Text on automatic",nl:"Tekst op automatisch"},e_pal_auto_accent:{en:"Automatic, accent",nl:"Automatisch, accent"},e_pal_eco:{en:"Water, eco",nl:"Water, eco"},e_pal_eco_soft:{en:"Water, eco, soft",nl:"Water, eco, zacht"},e_pal_eco_ink:{en:"Text on water, eco",nl:"Tekst op water, eco"},e_pal_perf:{en:"Water, performance",nl:"Water, prestatie"},e_pal_perf_soft:{en:"Water, performance, soft",nl:"Water, prestatie, zacht"},e_pal_perf_ink:{en:"Text on water, performance",nl:"Tekst op water, prestatie"},e_ramp:{en:"Colour by how full the bar is",nl:"Kleur naar hoe vol de balk is"},e_ramp_by_value:{en:"Color by value",nl:"Kleur naar waarde"},e_sched_pending:{en:"Text when a run is planned",nl:"Tekst als er een beurt gepland is"},e_sched_pending_help:{en:"Use a template that is empty when nothing is planned.",nl:"Gebruik een template die leeg is als er niets gepland is."},e_sched_clear_action:{en:"Action to cancel the planned run",nl:"Actie om de geplande beurt te annuleren"},e_sched_first_tab:{en:"First tab",nl:"Eerste tabblad"},e_split_menu_entity:{en:"Entity of the menu",nl:"Entiteit van het menu"},e_split_menu_entity_help:{en:"The menu marks the option that is the state of this entity.",nl:"Het menu markeert de optie die de status van deze entiteit is."},e_mapping_add:{en:"Add an action",nl:"Actie toevoegen"},e_tab_max_height:{en:"Maximum height",nl:"Maximale hoogte"},e_tab_max_height_help:{en:"In px or vh, for example 72vh. With more than one value (72vh, 810), the card uses the lowest one.",nl:"In px of vh, bijvoorbeeld 72vh. Bij meer waarden (72vh, 810) gebruikt de kaart de laagste."},ed_alert_severity:{en:"Severity",nl:"Ernst"},ed_alert_error:{en:"Error",nl:"Fout"},ed_alert_warning:{en:"Warning",nl:"Waarschuwing"},ed_alert_info:{en:"Information",nl:"Informatie"},e_vh_cleaning_area:{en:"Cleaned area",nl:"Gereinigde oppervlakte"},e_vh_water_shortage:{en:"Water shortage",nl:"Watertekort"},e_vh_clean_water:{en:"Clean water tank",nl:"Schoonwatertank"},e_vh_dirty_water:{en:"Dirty water tank",nl:"Vuilwatertank"},e_vh_consumables:{en:"Parts that wear out",nl:"Slijtende onderdelen"},e_vh_use_card:{en:"Settings from the vacuum card",nl:"Instellingen van de stofzuigerkaart"},e_vh_use_card_help:{en:"The vacuum card must be on this dashboard.",nl:"De stofzuigerkaart moet op dit dashboard staan."},e_vh_states:{en:"States of the vacuum",nl:"Statussen van de robotstofzuiger"},e_vh_idle_states:{en:"States without work",nl:"Statussen zonder werk"},e_vh_idle_states_help:{en:"In all other states, the card shows that the vacuum works.",nl:"Bij alle andere statussen toont de kaart dat de robot werkt."},e_vh_no_progress:{en:"States without progress",nl:"Statussen zonder voortgang"},e_vh_no_progress_help:{en:"A part of the state is enough: wash also matches washing_the_mop.",nl:"Een deel van de status is genoeg: wash past ook bij washing_the_mop."},e_vh_eta_min:{en:"Show the remaining time from",nl:"Toon de resterende tijd vanaf"},e_unit_help:{en:"Replaces the unit of the entity.",nl:"Vervangt de eenheid van de entiteit."},e_button_layout:{en:"Icon position",nl:"Plaats van het pictogram"},e_layout_inline:{en:"Before the text",nl:"Voor de tekst"},e_layout_stacked:{en:"Above the text",nl:"Boven de tekst"},e_group_gap:{en:"Space between buttons",nl:"Ruimte tussen de knoppen"},e_group_padding:{en:"Space above and below",nl:"Ruimte boven en onder"},e_active_shape:{en:"Shape of the active option",nl:"Vorm van de actieve optie"},e_accessible_name_help:{en:"A screen reader reads this name.",nl:"Een schermlezer leest deze naam voor."},e_ramp_unit:{en:"Limits",nl:"Grenzen"},e_ramp_unit_percent:{en:"Percentage of the bar",nl:"Percentage van de balk"},e_ramp_unit_value:{en:"Value of the entity",nl:"Waarde van de entiteit"},e_ramp_add:{en:"Add a colour",nl:"Kleur toevoegen"},e_ramp_remove:{en:"Remove this colour",nl:"Deze kleur verwijderen"},e_ramp_to:{en:"Up to",nl:"Tot"},e_custom_css:{en:"Custom CSS color",nl:"Eigen CSS-kleur"},e_use_simple:{en:"Use simple input",nl:"Eenvoudige invoer"},e_use_template:{en:"Use a template",nl:"Template gebruiken"},f_entity:{en:"Entity",nl:"Entiteit"},f_icon:{en:"Icon",nl:"Icoon"},f_tap_action:{en:"Tap action",nl:"Tikactie"},f_double_tap_action:{en:"Double tap action",nl:"Dubbeltikactie"},f_hold_action:{en:"Hold action",nl:"Vasthoudactie"},f_label:{en:"Label",nl:"Label"},f_name:{en:"Name",nl:"Naam"},f_subtitle:{en:"Subtitle",nl:"Ondertitel"},f_show_state:{en:"Show state",nl:"Status tonen"},f_state_display:{en:"State display",nl:"Statusweergave"},f_show_sub_buttons:{en:"Show sub buttons",nl:"Subknoppen tonen"},f_show_slider:{en:"Show slider",nl:"Schuifregelaar tonen"},f_columns:{en:"Columns",nl:"Kolommen"},f_wide:{en:"Wide",nl:"Breed"},f_variant:{en:"Variant",nl:"Variant"},f_value:{en:"Value",nl:"Waarde"},f_tile:{en:"Tile",nl:"Tegel"},f_step:{en:"Step",nl:"Stap"},f_stations:{en:"Stations",nl:"Zenders"},f_state:{en:"State",nl:"Status"},f_show_times:{en:"Show times",nl:"Tijden tonen"},f_show_seconds:{en:"Show seconds",nl:"Seconden tonen"},f_show_art:{en:"Show art",nl:"Hoes tonen"},f_seekable:{en:"Seekable",nl:"Verspringbaar"},f_metric:{en:"Metric",nl:"Meetwaarde"},f_image:{en:"Image",nl:"Afbeelding"},f_heading:{en:"Heading",nl:"Kop"},f_fallback_image:{en:"Fallback image",nl:"Reserve-afbeelding"},f_checked_value:{en:"Checked value",nl:"Waarde indien aangevinkt"},f_checked_entity:{en:"Checked entity",nl:"Entiteit voor aangevinkt"},f_background:{en:"Background",nl:"Achtergrond"},f_attribute:{en:"Attribute",nl:"Attribuut"},f_active_state:{en:"Active state",nl:"Actieve status"},f_layout:{en:"Layout",nl:"Indeling"},f_mode:{en:"Mode",nl:"Modus"},f_size:{en:"Size",nl:"Grootte"},f_shape:{en:"Shape",nl:"Vorm"},f_color:{en:"Color",nl:"Kleur"},f_title:{en:"Title",nl:"Titel"},f_options:{en:"Options",nl:"Opties"},f_unit:{en:"Unit",nl:"Eenheid"},f_min:{en:"Min",nl:"Min"},f_max:{en:"Max",nl:"Max"},f_style:{en:"Style",nl:"Stijl"},f_numbers:{en:"Numbers",nl:"Cijfers"},f_position:{en:"Position",nl:"Positie"},e_switcher:{en:"Switcher",nl:"Wisselaar"},e_accessible_name:{en:"Accessible name",nl:"Toegankelijke naam"},e_remember_sel:{en:"Remember the selection on this device",nl:"Keuze onthouden op dit toestel"},e_storage_key:{en:"Storage key (needed to remember)",nl:"Opslagsleutel (nodig om te onthouden)"},ed_glance_hide_quiet:{en:"Hide values that say nothing (no pollen, no rain, UV 0)",nl:"Verberg waarden zonder nieuws (geen pollen, geen regen, UV 0)"},ed_glance_alerts_entity:{en:"Weather warnings (shown on the second line while active)",nl:"Weerwaarschuwingen (op de tweede regel zolang actief)"},ed_expander_collapsible:{en:"Can be folded (off: its cards always show)",nl:"Inklapbaar (uit: de kaarten zijn altijd zichtbaar)"},ed_expander_progress:{en:"Progress ring around the icon (%)",nl:"Voortgangsring rond het icoon (%)"},ed_expander_progress_color:{en:"Progress ring color",nl:"Kleur van de voortgangsring"},ed_time_short_date:{en:"Short date (18/12 20:30)",nl:"Korte datum (18/12 20:30)"},ed_time_clearable:{en:"Clear button for a date & time",nl:"Wisknop voor een datum en tijd"},ed_alerts_entity:{en:"Warnings entity (e.g. the KMI warning sensor)",nl:"Waarschuwingsentiteit (bv. de KMI-waarschuwingssensor)"},ed_alerts_show:{en:"Show",nl:"Tonen"},ed_alerts_show_all:{en:"Active and upcoming",nl:"Actief en verwacht"},ed_alerts_show_active:{en:"Active only",nl:"Enkel actief"},ed_alerts_max:{en:"At most this many",nl:"Maximaal zoveel"},e_source_menu:{en:"Inputs as a menu (instead of stepping through them)",nl:"Ingangen als menu (in plaats van erdoor te stappen)"},ed_att_later_hours:{en:"Hours to hide an item after Later",nl:"Uren dat Later een item verbergt"},ed_att_errors_only:{en:"Only errors (worn parts and water tanks stay on the vacuum's page)",nl:"Enkel fouten (onderdelen en watertanks blijven op de pagina van de stofzuiger)"},ed_att_action2_label:{en:"Second button label",nl:"Label tweede knop"},ed_att_action2:{en:"Second button (optional)",nl:"Tweede knop (optioneel)"},ed_att_later:{en:"Can be put off (a Later button)",nl:"Kan uitgesteld worden (knop Later)"},ed_att_later_hours_item:{en:"Later hides it for (hours; empty = the card's setting)",nl:"Later verbergt het voor (uren; leeg = instelling van de kaart)"},ed_att_when:{en:"Shows when it",nl:"Toont wanneer het"},ed_att_when_on:{en:"is on",nl:"aan is"},ed_att_when_off:{en:"is off",nl:"uit is"},ed_att_when_below:{en:"is below …",nl:"onder … is"},ed_att_when_above:{en:"is above …",nl:"boven … is"},ed_att_when_is:{en:"is (state) …",nl:"(toestand) … is"},ed_att_when_is_not:{en:"is not (state) …",nl:"niet (toestand) … is"},ed_att_when_unavailable:{en:"is unavailable",nl:"niet beschikbaar is"},ed_att_when_custom:{en:"Custom conditions (several entities, and/or …)",nl:"Eigen voorwaarden (meerdere entiteiten, en/of …)"},ed_att_for:{en:"For at least (minutes; empty = right away)",nl:"Minstens zo lang (minuten; leeg = meteen)"},ed_att_value:{en:"Value",nl:"Waarde"},ed_att_mode_later:{en:"Only what was put off (a second copy, lower on the page)",nl:"Enkel wat uitgesteld is (een tweede kopie, lager op de pagina)"},ed_att_heading:{en:"Heading (optional)",nl:"Titel (optioneel)"},ed_att_heading_help:{en:"{n} becomes the number of items.",nl:"{n} wordt het aantal items."},ed_att_id:{en:"Name of this card (optional)",nl:"Naam van deze kaart (optioneel)"},ed_att_id_help:{en:"A name, so another card can show the same alerts.",nl:"Een naam, zodat een andere kaart dezelfde meldingen kan tonen."},ed_att_rules_from:{en:"Use the alerts of",nl:"Gebruik de meldingen van"},ed_att_rules_from_help:{en:"The name of the main card. This card shows when all alerts are set to later.",nl:"De naam van de hoofdkaart. Deze kaart verschijnt als alle meldingen op later staan."},ed_att_layout_horizontal:{en:"A carousel, swiped sideways",nl:"Een carrousel, opzij swipen"},ed_att_layout_vertical:{en:"A list, scrolled up and down",nl:"Een lijst, op en neer scrollen"},ed_att_rules_from_now_help:{en:"The name of another Needs attention card. Both cards then show the same list.",nl:"De naam van een andere aandachtkaart. Beide kaarten tonen dan dezelfde lijst."},ed_att_items:{en:"Alerts",nl:"Meldingen"},ed_att_add:{en:"Alert",nl:"Melding"},ed_att_sec_show:{en:"How it shows",nl:"Hoe het toont"},ed_att_sec_later:{en:"Later",nl:"Later"},ed_att_show_as:{en:"Show as",nl:"Toon als"},ed_att_layout_frame:{en:"A strip above another card (wall tablet)",nl:"Een strook boven een andere kaart (wandtablet)"},ed_att_heading_frame:{en:"Title of the list (empty = Needs attention)",nl:"Titel van de lijst (leeg = Vraagt aandacht)"},ed_att_rules_from_now:{en:"Use the alerts of another card (empty = this card's own)",nl:"Gebruik de meldingen van een andere kaart (leeg = die van deze kaart)"},e_tabs_variant:{en:"Appearance",nl:"Weergave"},e_tabs_connected:{en:"Connected switcher",nl:"Verbonden schakelaar"},e_tabs_secondary:{en:"Secondary navigation tabs",nl:"Secundaire navigatietabs"},e_tabs_selected:{en:"Tab to open on",nl:"Tab bij het openen"},e_tabs_selected_help:{en:"The value of the tab that opens first. Empty: the first tab.",nl:"De waarde van het tabblad dat eerst opent. Leeg: het eerste tabblad."},e_tabs_count:{en:"Count after the label (0 = hidden)",nl:"Aantal achter het label (0 = verborgen)"},e_tabs_buttons:{en:"Buttons at the end of the bar",nl:"Knoppen aan het einde van de balk"},e_tabs_fill:{en:"Tabs fill the space beside the buttons",nl:"Tabs vullen de ruimte naast de knoppen"},e_tabs_preset:{en:"Selected colour",nl:"Kleur van de geselecteerde tab"},e_tabs_preset_secondary:{en:"Secondary container",nl:"Secundaire container"},e_tabs_preset_primary:{en:"Primary",nl:"Primair"},e_equal_width:{en:"Equal-width options",nl:"Opties even breed"},ed_ws_title:{en:"Overview title",nl:"Titel van het overzicht"},ed_ws_title_help:{en:"Shown above the groups when there is more than one. Empty: “Schedules”.",nl:"Boven de groepen als er meer dan één is. Leeg: “Planningen”."},ed_ws_groups:{en:"Schedule groups",nl:"Planningsgroepen"},ed_ws_group:{en:"Schedule group",nl:"Planningsgroep"},ed_ws_group_name:{en:"Name",nl:"Naam"},ed_ws_icon:{en:"Icon",nl:"Pictogram"},ed_ws_schedule:{en:"Schedule helper",nl:"Planningshelper"},ed_ws_schedule_help:{en:"The schedule helper that holds this group's week; the card edits it.",nl:"De planningshelper met de week van deze groep; de kaart past hem aan."},ed_ws_run_by:{en:"Carried out by",nl:"Uitgevoerd door"},ed_ws_run_by_help:{en:"Other: another integration or automation reads the schedule helper.",nl:"Overige: een andere integratie of automatisering leest de schemahelper."},ed_ws_run_scheduler:{en:"Scheduler component",nl:"Scheduler-component"},ed_ws_run_other:{en:"Other",nl:"Overige"},ed_ws_colour:{en:"Colour",nl:"Kleur"},ed_ws_colour_help:{en:"Automatic picks one from the first device.",nl:"Automatisch kiest er een op basis van het eerste toestel."},ed_ws_colour_auto:{en:"Automatic",nl:"Automatisch"},ed_ws_colour_heat:{en:"Heating (orange)",nl:"Verwarming (oranje)"},ed_ws_colour_cool:{en:"Cooling (blue)",nl:"Koeling (blauw)"},ed_ws_colour_green:{en:"Green",nl:"Groen"},ed_ws_colour_light:{en:"Light (yellow)",nl:"Licht (geel)"},ed_ws_colour_neutral:{en:"Theme colour",nl:"Themakleur"},ed_ws_entities:{en:"Entities",nl:"Entiteiten"},ed_ws_devices:{en:"Settings per entity",nl:"Instellingen per entiteit"},ed_ws_entity:{en:"Device",nl:"Toestel"},ed_ws_member_name:{en:"Name (optional)",nl:"Naam (optioneel)"},ed_ws_default_temp:{en:"Temperature for new periods",nl:"Temperatuur voor nieuwe periodes"},ed_ws_default_temp_help:{en:"A new period starts at this temperature.",nl:"Een nieuwe periode begint op deze temperatuur."},ed_ws_presets:{en:"Presets",nl:"Voorinstellingen"},ed_ws_preset:{en:"Preset",nl:"Voorinstelling"},ed_ws_preset_name:{en:"Name",nl:"Naam"},ed_ws_preset_kind:{en:"Stored in",nl:"Bewaard in"},ed_ws_preset_kind_help:{en:"Choosing This card copies the helper's periods for one day.",nl:"Kies je Deze kaart, dan worden de periodes van één dag uit de helper gekopieerd."},ed_ws_preset_card:{en:"This card",nl:"Deze kaart"},ed_ws_preset_helper:{en:"A schedule helper",nl:"Een planningshelper"},ed_ws_preset_schedule:{en:"Schedule with the pattern",nl:"Planning met het patroon"},ed_ws_preset_schedule_help:{en:"The preset copies the periods of this helper. The helper does not change.",nl:"De preset kopieert de periodes van deze helper. De helper wijzigt niet."},ed_ws_source_day:{en:"Day to use for one day",nl:"Dag voor één dag"},ed_ws_source_day_help:{en:"The day that is copied when you use the preset for one day.",nl:"De dag die gekopieerd wordt als je de preset voor één dag gebruikt."},ed_ws_source_day_auto:{en:"The first day with periods",nl:"De eerste dag met periodes"},ed_ws_day_monday:{en:"Monday",nl:"Maandag"},ed_ws_day_tuesday:{en:"Tuesday",nl:"Dinsdag"},ed_ws_day_wednesday:{en:"Wednesday",nl:"Woensdag"},ed_ws_day_thursday:{en:"Thursday",nl:"Donderdag"},ed_ws_day_friday:{en:"Friday",nl:"Vrijdag"},ed_ws_day_saturday:{en:"Saturday",nl:"Zaterdag"},ed_ws_day_sunday:{en:"Sunday",nl:"Zondag"},ed_ws_plans:{en:"Whole-home plans",nl:"Plannen voor het hele huis"},ed_ws_plan:{en:"Plan",nl:"Plan"},ed_ws_plan_name:{en:"Name",nl:"Naam"},ed_ws_plan_skip:{en:"Leave unchanged",nl:"Ongewijzigd laten"},ed_ws_plans_help:{en:"A plan sets one preset for each group. Add presets to the groups first.",nl:"Een plan zet één preset per groep. Voeg eerst presets toe aan de groepen."},ed_att_kind:{en:"Kind",nl:"Soort"},ed_att_kind_rule:{en:"One alert, with a condition",nl:"Een melding, met een voorwaarde"},ed_att_kind_vacuum:{en:"Robot vacuum (its own alerts)",nl:"Robotstofzuiger (eigen meldingen)"},ed_att_frame_help:{en:"The card under the alerts. It always shows.",nl:"De kaart onder de meldingen. Die is altijd zichtbaar."},ed_att_return:{en:"Close the list after (seconds, 0 = never)",nl:"Lijst sluiten na (seconden, 0 = nooit)"},ed_att_kind_battery:{en:"Batteries (one item per low battery)",nl:"Batterijen (een item per lege batterij)"},ed_att_bat_all:{en:"Watch every battery device",nl:"Alle apparaten met een batterij volgen"},ed_att_bat_entities:{en:"Batteries to watch",nl:"Batterijen om te volgen"},ed_att_bat_exclude:{en:"Leave these out",nl:"Deze niet volgen"},ed_att_bat_custom:{en:"Own name or text for a battery (optional)",nl:"Eigen naam of tekst voor een batterij (optioneel)"},ed_att_bat_custom_entity:{en:"Battery",nl:"Batterij"},ed_att_bat_custom_detail:{en:"Detail line ({value} is the percentage)",nl:"Detailregel ({value} is het percentage)"},ed_att_bat_below:{en:"Low below (%)",nl:"Bijna leeg onder (%)"},ed_att_vacuum:{en:"Robot vacuum",nl:"Robotstofzuiger"},ed_att_brand:{en:"Brand",nl:"Merk"},ed_att_name:{en:"Text (empty = the entity's name; template allowed)",nl:"Tekst (leeg = naam van de entiteit; template mag)"},ed_att_secondary:{en:"Detail (empty = what triggered it, with its value; template allowed)",nl:"Detail (leeg = wat het uitlokte, met de waarde; template mag)"},ed_att_level:{en:"How urgent",nl:"Hoe dringend"},ed_att_level_urgent:{en:"Urgent (red)",nl:"Dringend (rood)"},ed_att_level_warning:{en:"Soon (yellow)",nl:"Binnenkort (geel)"},ed_att_level_info:{en:"Info (neutral)",nl:"Info (neutraal)"},ed_att_entity:{en:"What to watch (a tap on the item opens it)",nl:"Wat opvolgen (tikken op het item opent het)"},ed_att_action_label:{en:"Quick action label",nl:"Label snelle actie"},ed_att_action:{en:"Quick action (optional)",nl:"Snelle actie (optioneel)"},ed_att_conditions:{en:"Shows while",nl:"Toont zolang"},ed_att_conditions_help:{en:"The item shows while all conditions are true. Without conditions it never shows.",nl:"Het item verschijnt zolang alle voorwaarden kloppen. Zonder voorwaarden verschijnt het nooit."},ed_alerts_expanded:{en:"Show the full text",nl:"Volledige tekst tonen"},ed_cards:{en:"Cards",nl:"Kaarten"},ed_card:{en:"Card",nl:"Kaart"},ed_card_n:{en:"Card {n} · {type}",nl:"Kaart {n} · {type}"},ed_add_card:{en:"Add card",nl:"Kaart toevoegen"},ed_edit_card:{en:"Edit card",nl:"Kaart bewerken"},ed_remove_card:{en:"Remove card",nl:"Kaart verwijderen"},ed_back:{en:"Back",nl:"Terug"},ed_loading_picker:{en:"Loading card picker…",nl:"Kaartkiezer laden…"},ed_loading_editor:{en:"Loading card editor…",nl:"Kaarteditor laden…"},ed_layout:{en:"Layout",nl:"Indeling"},ed_gap:{en:"Gap (px)",nl:"Tussenruimte (px)"},ed_panels:{en:"Panels",nl:"Panelen"},ed_add_panel:{en:"Add panel",nl:"Paneel toevoegen"},ed_remove_panel:{en:"Remove panel",nl:"Paneel verwijderen"},ed_panel_id:{en:"Panel id (a button opens it with panel: id)",nl:"Paneel-id (een knop opent het met panel: id)"},ed_action_panel:{en:"Open a panel",nl:"Paneel openen"},ed_action_panel_id:{en:"Panel id (optional)",nl:"Paneel-id (optioneel)"},e_tilt:{en:"Tilt",nl:"Helling"},e_mirror_tilt:{en:"Tilt the other way",nl:"Naar de andere kant hellen"},ed_panel_id_taken:{en:"Empty, or already in use",nl:"Leeg, of al in gebruik"},ed_panel_heading:{en:"Heading",nl:"Titel"},ed_panel_large:{en:"Large pop-up",nl:"Grote pop-up"},ed_panel_head:{en:"Head row (heading, actions, back / close)",nl:"Kopregel (titel, acties, terug / sluiten)"},ed_panel_actions:{en:"Actions in the head row",nl:"Acties in de kopregel"},ed_panel_cards:{en:"Panel content",nl:"Inhoud van het paneel"},ed_panel_mode:{en:"Panels open",nl:"Panelen openen"},ed_panel_mode_inline:{en:"Inline (in place of the cards)",nl:"Inline (in plaats van de kaarten)"},ed_panel_mode_sheet:{en:"Bottom sheet",nl:"Onderblad"},ed_panel_timeout:{en:"Close after (s without a touch, 0 = never)",nl:"Sluiten na (s zonder aanraking, 0 = nooit)"},ed_stack_direction:{en:"Direction",nl:"Richting"},ed_stack_column:{en:"Column",nl:"Kolom"},ed_stack_row:{en:"Row (equal columns)",nl:"Rij (gelijke kolommen)"},e_spacer:{en:"Spacer",nl:"Tussenruimte"},e_spacer_height:{en:"Height",nl:"Hoogte"},e_spacer_height_help:{en:"Above the badges this is the whole empty space, at least about 20 px.",nl:"Boven de badges is dit de volledige lege ruimte, minstens ongeveer 20 px."},ed_stack_grow:{en:"Card that fills the height (number; empty: the last)",nl:"Kaart die de hoogte vult (nummer; leeg: de laatste)"},ed_switcher_bar:{en:"Bar",nl:"Balk"},ed_switcher_tabs:{en:"Tabs",nl:"Tabbladen"},ed_switcher_connected:{en:"Connected button group",nl:"Verbonden knoppengroep"},ed_switcher_size:{en:"Size (connected bar)",nl:"Grootte (verbonden balk)"},ed_items:{en:"Items",nl:"Items"},ed_item_name:{en:"Name (text or template)",nl:"Naam (tekst of template)"},ed_item_value:{en:"Value under the name (text or template)",nl:"Waarde onder de naam (tekst of template)"},ed_power_player:{en:"Player",nl:"Speler"},ed_power_name:{en:"Name (optional)",nl:"Naam (optioneel)"},ed_tile_icon:{en:"Icon (when there is no image)",nl:"Icoon (zonder afbeelding)"},ed_tile_match:{en:"Active when the player shows (default: the name)",nl:"Actief als de speler toont (standaard: de naam)"},ed_tile_close:{en:"Close the panel or sheet after a tap",nl:"Paneel of blad sluiten na een tik"},ed_tile_active_entity:{en:"Player that rings the active tile (default: the player above)",nl:"Speler die de actieve tegel aanduidt (standaard: de speler hierboven)"},ed_tile_active_attributes:{en:"Compare with (default: album, title, channel)",nl:"Vergelijken met (standaard: album, titel, kanaal)"},ed_flex:{en:"Share of the row (flex)",nl:"Aandeel in de rij (flex)"},ed_btn_confirm:{en:"Confirm with a gesture",nl:"Bevestigen met een gebaar"},ed_btn_confirm_hold:{en:"Hold",nl:"Vasthouden"},ed_btn_confirm_slide:{en:"Slide",nl:"Schuiven"},ed_btn_confirm_both:{en:"Also when turning off",nl:"Ook bij uitschakelen"},ed_btn_confirm_threshold:{en:"Slide distance to commit",nl:"Schuifafstand om te bevestigen"},ed_btn_confirm_hold_ms:{en:"Hold time",nl:"Houdtijd"},ed_alerts:{en:"Alerts (the first that applies shows)",nl:"Meldingen (de eerste die geldt verschijnt)"},ed_alert_entity:{en:"Entity (optional)",nl:"Entiteit (optioneel)"},ed_alert_state:{en:"When the entity is (default: not idle)",nl:"Als de entiteit staat op (standaard: niet in rust)"},ed_alert_text:{en:"Text or template (an empty result: no alert)",nl:"Tekst of template (leeg resultaat: geen melding)"},ed_alert_color:{en:"Background colour",nl:"Achtergrondkleur"},ed_alert_color_on:{en:"Text colour",nl:"Tekstkleur"},ed_alert_action:{en:"Tap action",nl:"Tikactie"},ed_alerts_title:{en:"Alerts",nl:"Meldingen"},ed_alert_tints:{en:"An alert recolours the whole hero",nl:"Een melding kleurt de hele hero"},ed_list_entities_helper:{en:"Readings only; text lines and mixed lists go in Rows below (Rows win).",nl:"Alleen metingen; tekstregels en gemengde lijsten horen in Rijen hieronder (Rijen winnen)."},ed_list_rows:{en:"Rows",nl:"Rijen"},ed_row_text:{en:"Text or template (makes the row a text line)",nl:"Tekst of template (maakt van de rij een tekstregel)"},ed_row_entity:{en:"Entity (a reading; on a text line: what a tap opens)",nl:"Entiteit (een meting; bij een tekstregel: wat een tik opent)"},ed_row_name:{en:"Name (text or template)",nl:"Naam (tekst of template)"},ed_row_attribute:{en:"Attribute instead of the state",nl:"Attribuut in plaats van de status"},ed_row_unit:{en:"Unit",nl:"Eenheid"},e_ma_title:{en:"Names of the attributes",nl:"Namen van de attributen"},e_ma_volume_steps:{en:"Volume in steps",nl:"Volume in stappen"},e_ma_steps:{en:"Number of volume steps",nl:"Aantal volumestappen"},e_ma_limit:{en:"Maximum volume",nl:"Maximaal volume"},e_ma_controls:{en:"Available controls",nl:"Beschikbare knoppen"},e_ma_transition:{en:"Turning on or off",nl:"Bezig met in- of uitschakelen"},e_ma_input:{en:"Input",nl:"Ingang"},e_active_states:{en:"Active states",nl:"Actieve statussen"},e_markers:{en:"Marks on the scale",nl:"Markeringen op de schaal"},e_marker_value:{en:"Number or entity",nl:"Getal of entiteit"},e_scale_colors:{en:"Colors of the scale",nl:"Kleuren van de schaal"},e_lock_shape:{en:"Shape",nl:"Vorm"},e_lock_shape_cookie:{en:"Cookie",nl:"Koekje"},e_lock_shape_square:{en:"Rounded square",nl:"Afgerond vierkant"},e_lock_shape_concave:{en:"Square with curved sides",nl:"Vierkant met holle zijden"},e_lock_shape_gem:{en:"Gem",nl:"Edelsteen"},e_cp_mode_size:{en:"Size of the mode buttons",nl:"Grootte van de modusknoppen"},e_cp_show_current:{en:"Show the current temperature",nl:"Toon de huidige temperatuur"},e_media_off_animation:{en:"Show a moving shape when the player is off",nl:"Toon een bewegende vorm als de speler uit is"},e_mh_device_name:{en:"Name when the player is off",nl:"Naam als de speler uit is"},e_wg_chevron:{en:"Show an arrow",nl:"Toon een pijl"},e_wh_separator:{en:"Character between night and day",nl:"Teken tussen nacht en dag"},e_hero_locked_state:{en:"State when locked",nl:"Status bij vergrendeld"},e_carousel_match:{en:"State when selected",nl:"Status bij geselecteerd"},e_carousel_match_help:{en:"Only for a tile with its own entity.",nl:"Alleen voor een tegel met een eigen entiteit."},e_alarm_zone_wait:{en:"Time to wait for a zone",nl:"Wachttijd voor een zone"},e_sched_show_time:{en:"Show the time tab",nl:"Toon het tabblad Tijd"},e_split_attribute:{en:"Attribute with the selected option",nl:"Attribuut met de gekozen optie"},ed_ws_eco:{en:"Eco temperature",nl:"Eco-temperatuur"},ed_ws_eco_help:{en:"The card uses this when RoomMind does not report one.",nl:"De kaart gebruikt dit als RoomMind er geen meldt."},ed_ws_quick:{en:"Quick temperatures",nl:"Snelle temperaturen"}});const ae=e=>e.helper,oe=(e,n)=>t`
  <ha-sortable
    handle-selector=".drag-handle"
    @item-moved=${t=>{t.stopPropagation();const{oldIndex:n,newIndex:a}=t.detail;n!==a&&e(n,a)}}
  >
    <div>${n}</div>
  </ha-sortable>
`,le={name:"brand",label:"e_brand_profil",selector:{select:{mode:"dropdown",options:[{value:"roborock",label:"Roborock"},{value:"ecovacs",label:"Ecovacs"},{value:"generic",label:"e_generi_other"}]}}},ie={name:"use_vacuum_card",label:"e_vh_use_card",helper:"e_vh_use_card_help",selector:{boolean:{}}},se=[{name:"status_entity",label:"e_status_work_mode",selector:{entity:{}}},{name:"progress_entity",label:"e_cleani_progre",selector:{entity:{}}},{name:"battery_entity",label:"e_battery",selector:{entity:{}}},{name:"room_entity",label:"e_curren_room",selector:{entity:{}}},{name:"cleaning_time_entity",label:"e_elapse_cleani_time",selector:{entity:{}}},{name:"error_entity",label:"vh_vacuum_error",selector:{entity:{}}},{name:"dock_error_entity",label:"vh_dock_error",selector:{entity:{}}},{name:"mop_drying_entity",label:"e_mop_drying",selector:{entity:{}}},{name:"last_clean_entity",label:"e_last_clean_finish",selector:{entity:{}}},{name:"cleaning_area_entity",label:"e_vh_cleaning_area",selector:{entity:{}}},{name:"water_shortage_entity",label:"e_vh_water_shortage",selector:{entity:{}}},{name:"clean_water_entity",label:"e_vh_clean_water",selector:{entity:{}}},{name:"dirty_water_entity",label:"e_vh_dirty_water",selector:{entity:{}}},{name:"consumable_entities",label:"e_vh_consumables",selector:{entity:{domain:"sensor",multiple:!0}}}],re=[{name:"consumable_hours",label:"e_warn_when_consum",selector:{number:{min:0,max:200,mode:"box"}}},{name:"consumable_percent",label:"e_warn_when_lifesp",selector:{number:{min:0,max:100,mode:"box"}}}],_e=e=>({select:{multiple:!0,custom_value:!0,options:e}}),ce={name:"idle_states",label:"e_vh_idle_states",helper:"e_vh_idle_states_help",selector:_e(o("ecovacs").idle_states)},de={name:"no_progress_states",label:"e_vh_no_progress",helper:"e_vh_no_progress_help",selector:_e(l)},me={name:"eta_min_progress",label:"e_vh_eta_min",selector:{number:{min:0,max:100,mode:"box",unit_of_measurement:"%"}}},he=["cleaning_area_entity","clean_water_entity","dirty_water_entity","consumable_entities"],pe=["error_entity","dock_error_entity","water_shortage_entity","clean_water_entity","dirty_water_entity","consumable_entities"],ue=se.filter(e=>!he.includes(e.name)),be=({status:e=!1}={})=>({title:"e_entity_overri",icon:"mdi:link-variant",...e?{expanded:!1}:{},fields:e?ue:se}),ge=({status:e=!1}={})=>({title:"e_vh_states",icon:"mdi:state-machine",expanded:!1,fields:e?[ce,me]:[ce,de,me]}),fe=re,ve=[...se.filter(e=>pe.includes(e.name)),...re],ye=e=>({brand:"roborock",idle_states:o(e?.brand??"roborock").idle_states,no_progress_states:l,eta_min_progress:5}),we=(e,t)=>"idle_states"!==e&&"no_progress_states"!==e||!Array.isArray(t)||t.length?t:void 0;function xe(e,t){return Object.prototype.hasOwnProperty.call(e||{},t)}const ke="materia-panel",$e=["more-info","toggle","navigate","url","perform-action","assist","none"],Se={"call-service":"perform-action"};function ze(e){return e?.action?(e=>e?.action===ke)(e)?"panel":Se[e.action]??e.action:"default"}function Ee(e,t,n,a){const o=Se[t]??t,l=[{value:"default",label:o?`${n("default_action")} (${n(o)})`:n("default_action")}];for(const e of $e)l.push({value:e,label:n(e)}),"navigate"===e&&l.push({value:"panel",label:a});return l.some(t=>t.value===e)||l.push({value:e,label:e}),l}const Ae=/(^|_)(tap|hold)_action(_(un)?checked)?$|^action2?$/;function je(e){const t=e?.selector?.ui_action;return!!t&&!t.actions&&Ae.test(e.name||"")}const Te=new WeakMap;const Ce=e=>!!e&&"object"==typeof e&&!Array.isArray(e);function Le(e){return Ce(e)?Object.entries(e).map(([e,t])=>({id:e,entry:t})):[]}function Oe(e){const t=Ce(e)?e:{};if(t.type)return{heading:"",actions:[],cards:[t],head:!0};let n=[];return Array.isArray(t.cards)?n=t.cards:Ce(t.card)&&(n=[t.card]),{heading:"string"==typeof t.heading?t.heading:null==t.heading?"":String(t.heading),actions:Array.isArray(t.actions)?t.actions:[],cards:n,head:!1!==t.head}}function Fe(e,t){const n=Ce(e)&&!!e.type,a=n?{cards:[e]}:{...Ce(e)?e:{}};if("heading"in t&&(t.heading?a.heading=t.heading:delete a.heading),"actions"in t&&(t.actions?.length?a.actions=t.actions:delete a.actions),"head"in t&&(!1===t.head?a.head=!1:delete a.head),"cards"in t){const e=Array.isArray(t.cards)?t.cards:[];"card"in a&&!("cards"in a)&&1===e.length?a.card=e[0]:(delete a.card,a.cards=e)}const o=Object.keys(a);return n&&1===o.length&&1===a.cards?.length?a.cards[0]:a}function Be(e){if(!e.length)return;const t={};for(const{id:n,entry:a}of e)t[n]=a;return t}function De(e,t,n){const a=function(e){return String(e??"").trim().replace(/\s+/g,"_")}(n),o=Le(e);return a?a===t?e:o.some(e=>e.id===a)?null:Be(o.map(e=>e.id===t?{id:a,entry:e.entry}:e)):null}function Pe(e,t="panel"){const n=function(e,t="panel"){const n=new Set(Object.keys(Ce(e)?e:{}));if(!n.has(t))return t;let a=2;for(;n.has(`${t}_${a}`);)a++;return`${t}_${a}`}(e,t);return{id:n,panels:{...Ce(e)?e:{},[n]:{cards:[]}}}}let Me=null;const Ie=(e,t)=>e.dispatchEvent(new CustomEvent("value-changed",{detail:{value:t},bubbles:!0,composed:!0})),We=e=>e.stopPropagation(),He=e=>{const t=e?.type||"card";if(t.startsWith("custom:")){const e=t.slice(7);return(globalThis.customCards||[]).find(t=>t.type===e)?.name||e}return t.charAt(0).toUpperCase()+t.slice(1).replace(/-/g," ")},Ve=i`
  :host {
    display: block;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 40px;
    margin-top: 8px;
    font-weight: 600;
    font-size: 14px;
  }
  .hint,
  .loading {
    font-size: 12px;
    opacity: 0.6;
    margin-bottom: 4px;
  }
  .card-row {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 2px 4px 2px 12px;
    margin-top: 6px;
    border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
    border-radius: 10px;
  }
  .card-row span {
    flex: 1;
    font-size: 13px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .drag-handle {
    cursor: grab;
    opacity: 0.5;
    --mdc-icon-size: 20px;
    flex-shrink: 0;
  }
  hui-card-picker {
    display: block;
    margin-top: 8px;
  }
  .edit-head {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-top: 16px;
    font-weight: 600;
    font-size: 14px;
  }
  .slot-body {
    margin-top: 8px;
  }
`;class Re extends r{static properties={hass:{attribute:!1},lovelace:{attribute:!1},label:{type:String},_ready:{state:!0}};static styles=Ve;connectedCallback(){super.connectedCallback(),this._ready||this._load()}_load(e=0){(customElements.get("hui-card-element-editor")&&customElements.get("hui-card-picker")?Promise.resolve():(Me??=(async()=>{(await _()).createCardElement({type:"vertical-stack",cards:[]});const e=await Promise.race([customElements.whenDefined("hui-vertical-stack-card"),new Promise((e,t)=>setTimeout(()=>t(new Error("timeout")),15e3))]);await e.getConfigElement(),await Promise.all([customElements.whenDefined("hui-card-picker"),customElements.whenDefined("hui-card-element-editor")])})().catch(()=>{Me=null}),Me)).then(()=>{this._ready=!!customElements.get("hui-card-picker")&&!!customElements.get("hui-card-element-editor"),!this._ready&&e<5&&this.isConnected&&setTimeout(()=>this._load(e+1),1e3)})}_picker(e){return this._ready?t`<div @value-changed=${We}><hui-card-picker
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      @config-changed=${t=>{t.stopPropagation(),e(t.detail.config)}}
    ></hui-card-picker></div>`:t`<div class="loading">${a("ed_loading_picker",this.hass)}</div>`}_editor(e,n){return this._ready?t`<div @value-changed=${We}><hui-card-element-editor
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      .value=${e}
      @config-changed=${e=>{e.stopPropagation(),n(e.detail.config)}}
    ></hui-card-element-editor></div>`:t`<div class="loading">${a("ed_loading_editor",this.hass)}</div>`}_iconButton(e,n,a){return t`<ha-icon-button .label=${n} @click=${a}><ha-icon icon=${e}></ha-icon></ha-icon-button>`}}class Ne extends Re{static properties={cards:{attribute:!1},hint:{type:String},types:{attribute:!1},addButton:{type:Boolean,attribute:"add-button"},_editing:{state:!0},_adding:{state:!0}};get _cards(){return Array.isArray(this.cards)?this.cards:[]}_write(e){this.cards=e,Ie(this,e)}_move(e,t){const n=[...this._cards],[a]=n.splice(e,1);n.splice(t,0,a),this._editing===e&&(this._editing=t),this._write(n)}_remove(e){const t=[...this._cards];t.splice(e,1),this._editing===e&&(this._editing=null),this._write(t)}_update(e,t){const n=[...this._cards];n[e]=t,this._write(n)}_typePicker(e){return t`<div @value-changed=${t=>{t.stopPropagation();const n=t.detail.value;if(!n)return;const a=customElements.get(n.replace("custom:",""))?.getStubConfig?.(this.hass);Promise.resolve(a).then(t=>e({type:n,...t}))}}><ha-selector
      .hass=${this.hass}
      .label=${a("ed_add_card",this.hass)}
      .selector=${{select:{mode:"dropdown",options:this.types.map(e=>({value:e,label:He({type:e})}))}}}
    ></ha-selector></div>`}render(){const e=this._cards,o=this._editing;if(null!=o&&e[o])return t`
        <div class="edit-head">
          ${this._iconButton("mdi:arrow-left",a("ed_back",this.hass),()=>this._editing=null)}
          <span>${a("ed_card_n",this.hass,{n:o+1,type:He(e[o])})}</span>
        </div>
        ${this._editor(e[o],e=>this._update(o,e))}
      `;const l=!this.addButton||this._adding;return t`
      <div class="head">
        <span>${n(this.label,this.hass)??""}</span>
        ${this.addButton?this._iconButton(this._adding?"mdi:close":"mdi:plus",a("ed_add_card",this.hass),()=>this._adding=!this._adding):s}
      </div>
      ${this.hint?t`<div class="hint">${n(this.hint,this.hass)}</div>`:s}
      ${oe((e,t)=>this._move(e,t),e.map((e,n)=>t`<div class="card-row">
            <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
            <span>${He(e)}</span>
            ${this._iconButton("mdi:pencil",a("ed_edit_card",this.hass),()=>this._editing=n)}
            ${this._iconButton("mdi:delete",a("ed_remove_card",this.hass),()=>this._remove(n))}
          </div>`))}
      ${l?(this.types?this._typePicker:this._picker).call(this,e=>{this._adding=!1,this._write([...this._cards,e])}):s}
    `}}customElements.define("materia-card-list-editor",Ne),customElements.define("materia-card-slot-editor",class extends Re{static properties={card:{attribute:!1},_open:{state:!0}};_write(e){this.card=e,Ie(this,e)}render(){const e=this.card&&"object"==typeof this.card?this.card:null;return t`
      <div class="head"><span>${n(this.label,this.hass)??a("ed_card",this.hass)}</span></div>
      ${e?t`<div class="card-row">
              <span>${He(e)}</span>
              ${this._iconButton(this._open?"mdi:chevron-up":"mdi:pencil",a("ed_edit_card",this.hass),()=>this._open=!this._open)}
              ${this._iconButton("mdi:delete",a("ed_remove_card",this.hass),()=>{this._open=!1,this._write(void 0)})}
            </div>
            ${this._open?t`<div class="slot-body">${this._editor(e,e=>this._write(e))}</div>`:s}`:this._picker(e=>{this._open=!0,this._write(e)})}
    `}});const Ge={text:{}},qe={boolean:{}},Ke={ui_action:{}},Ue={navigation:{}},Ze=[{name:"pipeline_id",label:"pipeline_id",selector:{assist_pipeline:{include_last_used:!0}}},{name:"start_listening",label:"start_listening",selector:qe}],Je=["hui-perform-action-editor","ha-service-control"],Qe=()=>Je.find(e=>customElements.get(e)),Xe=(e,t)=>e.dispatchEvent(new CustomEvent("value-changed",{detail:{value:t},bubbles:!0,composed:!0}));class Ye extends r{static properties={hass:{attribute:!1},lovelace:{attribute:!1},selector:{attribute:!1},value:{attribute:!1},label:{},_perform:{state:!0}};_kept={};constructor(){super(),this._perform=Qe()}static styles=i`
    :host {
      display: block;
    }
    [hidden] {
      display: none !important;
    }
    .stack {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .label {
      font-size: 12px;
      font-weight: 500;
      color: var(--secondary-text-color);
    }
    ha-selector {
      display: block;
      width: 100%;
    }
  `;_emit(e){this.value=e,Xe(this,e)}connectedCallback(){super.connectedCallback(),this._perform||Promise.any(Je.map(e=>customElements.whenDefined(e))).then(()=>this._perform=Qe())}_pick(e){e.stopPropagation();const t=e.detail.value||"default",n=ze(this.value);t!==n&&(this._kept[n]=this.value,this._emit(this._kept[t]??function(e){if("default"!==e)return"panel"===e?{action:ke}:"navigate"===e?{action:e,navigation_path:""}:"url"===e?{action:e,url_path:""}:{action:e}}(t)))}_set(e){return t=>{t.stopPropagation(),this._emit({...this.value,[e]:t.detail.value})}}_whole(e){e.stopPropagation(),this._emit(e.detail.value)}_on(e){return t=>{t.stopPropagation(),this._emit(Fe(this.value,{[e]:t.detail.value}))}}_setId(e){e.stopPropagation();const{panel:t,...n}=this.value,a=(e.detail.value??"").trim();this._emit(a?{...n,panel:a}:n)}_setLarge(e){e.stopPropagation();const{size:t,...n}=this.value;this._emit(e.detail.value?{...n,size:"large"}:n)}_renderPanel(){const e=this.hass,n=Oe(this.value),o=this.lovelace??function(e){for(let t=e;t;t=t.assignedSlot??t.parentNode??t.host)if(t.lovelace)return t.lovelace}(this),l=(a,l)=>t`<materia-card-list-editor
      add-button
      .hass=${e}
      .lovelace=${o}
      .label=${l}
      .cards=${n[a]}
      @value-changed=${this._on(a)}
    ></materia-card-list-editor>`;return t`
      <ha-selector
        .hass=${e}
        .selector=${Ge}
        .label=${a("ed_action_panel_id",e)}
        .value=${this.value.panel??""}
        .required=${!1}
        @value-changed=${this._setId}
      ></ha-selector>
      <ha-selector
        .hass=${e}
        .selector=${Ge}
        .label=${a("ed_panel_heading",e)}
        .value=${n.heading}
        .required=${!1}
        @value-changed=${this._on("heading")}
      ></ha-selector>
      <ha-selector
        .hass=${e}
        .selector=${qe}
        .label=${a("ed_panel_head",e)}
        .value=${n.head}
        @value-changed=${this._on("head")}
      ></ha-selector>
      <ha-selector
        .hass=${e}
        .selector=${qe}
        .label=${a("ed_panel_large",e)}
        .value=${"large"===this.value.size}
        @value-changed=${this._setLarge}
      ></ha-selector>
      ${n.head?l("actions",a("ed_panel_actions",e)):s}
      ${l("cards",a("ed_panel_cards",e))}
    `}_renderDetails(e){const n=this.hass,a=e=>n.localize(`ui.panel.lovelace.editor.action-editor.${e}`);if("panel"===e)return this._renderPanel();if("navigate"===e||"url"===e){const o="url"===e?"url_path":"navigation_path";return t`<ha-selector
        .hass=${n}
        .selector=${"url"===e?Ge:Ue}
        .label=${a(o)}
        .value=${this.value[o]??""}
        @value-changed=${this._set(o)}
      ></ha-selector>`}return"assist"===e?t`<ha-form
        .hass=${n}
        .data=${this.value}
        .schema=${Ze}
        .computeLabel=${e=>a(e.label)}
        @value-changed=${this._whole}
      ></ha-form>`:"perform-action"===e&&"ha-service-control"===this._perform?(this.__call?.of!==this.value&&(this.__call={of:this.value,value:(o=this.value,{action:o.perform_action??o.service??"",data:o.data??o.service_data,target:o.target})}),t`<ha-service-control
        .hass=${n}
        .value=${this.__call.value}
        narrow
        style="--service-control-padding: 0"
        @value-changed=${e=>{e.stopPropagation(),this._emit(function(e,t){const{service:n,service_data:a,data:o,target:l,...i}=e;return{...i,action:"perform-action",perform_action:t?.action??"",...t?.target?{target:t.target}:{},...t?.data?{data:t.data}:{}}}(this.value,e.detail.value))}}
      ></ha-service-control>`):"perform-action"===e&&this._perform?t`<hui-perform-action-editor .hass=${n} .config=${this.value} @value-changed=${this._whole}></hui-perform-action-editor>`:s;var o}render(){if(!this.hass)return s;const e=ze(this.value),n=!this._perform;return t`<div class="stack">
      ${this.label?t`<div class="label">${this.label}</div>`:s}
      <ha-selector
        .hass=${this.hass}
        .selector=${this._list(e)}
        .value=${e}
        @value-changed=${this._pick}
      ></ha-selector>
      ${this._renderDetails(e)}
      ${n?t`<ha-selector
            ?hidden=${"perform-action"!==e}
            .hass=${this.hass}
            .selector=${this.selector??Ke}
            .value=${"panel"===e?void 0:this.value}
            @value-changed=${this._whole}
          ></ha-selector>`:s}
    </div>`}_list(e){const t=this.hass.locale?.language,n=this.selector?.ui_action?.default_action,o=`${t}|${n}|${e}`;if(this.__list?.key!==o){const t=e=>this.hass.localize(`ui.panel.lovelace.editor.action-editor.actions.${e}`)||e;this.__list={key:o,selector:{select:{mode:"dropdown",options:Ee(e,n,t,a("ed_action_panel",this.hass))}}}}return this.__list.selector}}class et extends r{static properties={hass:{attribute:!1},data:{attribute:!1},schema:{attribute:!1},computeLabel:{attribute:!1},computeHelper:{attribute:!1}};static styles=i`
    :host {
      display: block;
      width: 100%;
    }
    .stack {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .helper {
      margin-top: -16px;
      padding: 0 16px;
      font-size: 12px;
      color: var(--secondary-text-color);
    }
  `;_changed(e,t){e.stopPropagation(),Xe(this,t)}render(){return this.hass?t`<div class="stack">
      ${function(e){const t=Array.isArray(e)?e:[];if(Te.has(t))return Te.get(t);const n=[];for(const e of t)je(e)?n.push({field:e}):n.at(-1)?.schema?n.at(-1).schema.push(e):n.push({schema:[e]});return Te.set(t,n),n}(this.schema).map(e=>e.field?t`<materia-action-field
              .hass=${this.hass}
              .selector=${e.field.selector}
              .value=${this.data?.[e.field.name]}
              .label=${ne(e.field,this.hass)}
              @value-changed=${t=>this._changed(t,{...this.data,[e.field.name]:t.detail.value})}
            ></materia-action-field>
            ${e.field.helper?t`<div class="helper">${e.field.helper}</div>`:s}`:t`<ha-form
              .hass=${this.hass}
              .data=${this.data}
              .schema=${e.schema}
              .computeLabel=${this.computeLabel??ne}
              .computeHelper=${this.computeHelper??ae}
              @value-changed=${e=>this._changed(e,e.detail.value)}
            ></ha-form>`)}
    </div>`:s}}customElements.define("materia-action-field",Ye),customElements.define("materia-form",et);const tt="#1F1A12",nt=(e,t)=>t?`var(${e}, ${t})`:`var(${e})`,at=(e,t,n,a)=>({value:nt(`--md-sys-cust-color-${e}`,n),swatch:nt(`--md-sys-cust-color-${e}`,n),label:t,...a}),ot=(e,t,n)=>({value:nt(`--md-sys-color-${e}`),swatch:nt(`--md-sys-color-${e}`),label:t,...n}),lt=(e,t)=>({on:nt(`--md-sys-cust-color-${e}`,t)}),it=e=>({on:nt(`--md-sys-color-on-${e}`)}),st={ink:!0},rt={on:tt},_t=[{title:"e_pal_colors",options:[at("weather-sun","e_pal_sun","#F2B500",rt),at("scale-yellow","e_pal_yellow","#C7A128",rt),at("scale-orange","e_pal_orange","#D9713C",rt),at("scale-red","e_pal_red","#C94D42"),at("scale-maroon","e_pal_maroon","#7A4040"),at("scale-purple","e_pal_purple","#8A4DA3"),at("weather-rain","e_pal_blue","#2E86E0",rt),at("scale-green","e_pal_green","#5E9E50",rt),at("weather-cloud","e_pal_cloud","#9FA9B7",rt),at("weather-cloud-dark","e_pal_cloud_dark","#6F7A8A"),at("weather-snow","e_pal_snow","#AEB8C4",rt),at("weather-moon","e_pal_moon","#5961C2"),{value:tt,swatch:tt,label:"e_pal_dark_ink",ink:!0}]},{title:"e_pal_theme",options:[ot("primary","e_pal_primary",it("primary")),ot("primary-container","e_pal_primary_soft",it("primary-container")),ot("secondary","e_pal_secondary",it("secondary")),ot("secondary-container","e_pal_secondary_soft",it("secondary-container")),ot("tertiary","e_pal_tertiary",it("tertiary")),ot("tertiary-container","e_pal_tertiary_soft",it("tertiary-container")),ot("surface-container","e_pal_surface",{on:nt("--md-sys-color-on-surface")}),ot("on-surface","e_pal_on_surface",st)]},{title:"e_pal_states",options:[at("light","e_pal_light","#FEE082",lt("on-light","#745D00")),at("light-container","e_pal_light_soft","#FEEFCA",lt("on-light","#745D00")),at("on-light","e_pal_light_ink","#745D00",st),at("device","e_pal_device","#D9E2FE",lt("on-device","#0156CF")),at("device-container","e_pal_device_soft","#EDF0FF",lt("on-device","#0156CF")),at("on-device","e_pal_device_ink","#0156CF",st),at("warning","e_pal_warning","#D9A000",lt("on-warning","#4A3A00")),at("warning-container","e_pal_warning_soft","#FEEFCA",lt("on-warning-container","#745D00")),at("on-warning","e_pal_warning_ink","#4A3A00",st),at("on-warning-container","e_pal_warning_soft_ink","#745D00",st),at("error","e_pal_error","#B3261E",lt("on-error","#FFFFFF")),at("error-container","e_pal_error_soft","#F9DEDC",lt("on-error-container","#410E0B")),at("on-error","e_pal_error_ink","#FFFFFF",st),at("on-error-container","e_pal_error_soft_ink","#410E0B",st),ot("error","e_pal_theme_error",it("error")),ot("error-container","e_pal_theme_error_soft",it("error-container"))]},{title:"e_pal_climate",options:[at("climate-heat","e_pal_heat","#FFDFD4",lt("on-climate-heat","#A14614")),at("climate-heat-container","e_pal_heat_soft","#FFEEE9",lt("on-climate-heat","#A14614")),at("climate-heat-accent","e_pal_heat_accent","#A14614"),at("on-climate-heat","e_pal_heat_ink","#A14614",st),at("climate-cool","e_pal_cool","#D3E8FF",lt("on-climate-cool","#205F82")),at("climate-cool-container","e_pal_cool_soft","#EAF3FF",lt("on-climate-cool","#205F82")),at("climate-cool-accent","e_pal_cool_accent","#205F82"),at("on-climate-cool","e_pal_cool_ink","#205F82",st),at("climate-auto","e_pal_auto","#D4EBDD",lt("on-climate-auto","#2E5E44")),at("climate-auto-container","e_pal_auto_soft","#EAF6EE",lt("on-climate-auto","#2E5E44")),at("climate-auto-accent","e_pal_auto_accent","#2E5E44"),at("on-climate-auto","e_pal_auto_ink","#2E5E44",st),at("water-eco","e_pal_eco","#C8E6C9",lt("on-water-eco","#256029")),at("water-eco-container","e_pal_eco_soft","#E6F4EA",lt("on-water-eco","#256029")),at("on-water-eco","e_pal_eco_ink","#256029",st),at("water-performance","e_pal_perf","#FFD1B0",lt("on-water-performance","#9C3A00")),at("water-performance-container","e_pal_perf_soft","#FFEDE0",lt("on-water-performance","#9C3A00")),at("on-water-performance","e_pal_perf_ink","#9C3A00",st)]}],ct=_t.flatMap(e=>e.options),dt=e=>/^\s*var\(\s*(--[\w-]+)\s*(?:,[^()]*)?\)\s*$/.exec(e)?.[1]??null,mt=new Map(ct.map(e=>[dt(e.value)??e.value,e]));function ht(e){return"string"!=typeof e?null:mt.get(dt(e)??e)??null}function pt(e,t,n,a=!0){const o={...e};if(n?o[t]=n:delete o[t],!a)return o;const l=`${t}_on`,i=ht(e?.[t])?.on,s=!e?.[l]||!!i&&(e[l]===i||((e,t)=>e===t||!!ht(e)&&ht(e)===ht(t))(e[l],i));if(!s)return o;const r=ht(n)?.on;return r?o[l]=r:delete o[l],o}function ut(e){return e&&"string"==typeof e&&(e.includes("{{")||e.includes("{%"))}const bt={template:{}},gt={text:{}};class ft extends r{static properties={hass:{attribute:!1},label:{},value:{},ink:{type:Boolean},_open:{state:!0},_customOpen:{state:!0}};static styles=i`
    :host { display: block; }

    .label {
      font-size: 12px;
      color: var(--secondary-text-color);
      padding: 0 0 4px 4px;
    }

    .trigger {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      box-sizing: border-box;
      padding: 11px 12px;
      border: none;
      border-bottom: 1px solid var(--mdc-text-field-idle-line-color, rgba(0, 0, 0, 0.42));
      border-radius: 4px 4px 0 0;
      background: var(--mdc-text-field-fill-color, rgba(0, 0, 0, 0.06));
      color: var(--primary-text-color);
      font: inherit;
      font-size: 14px;
      cursor: pointer;
      text-align: left;
    }
    .trigger.open {
      border-bottom: 2px solid var(--primary-color);
      padding-bottom: 10px;
    }
    .trigger .value { flex: 1; min-width: 0; }
    .chev { color: var(--secondary-text-color); }

    .panel {
      margin-top: 4px;
      border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
      border-radius: 10px;
      max-height: 320px;
      overflow-y: auto;
      background: var(--card-background-color, var(--ha-card-background, #1c1c1c));
      padding: 4px 0;
    }

    .grp {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--secondary-text-color);
      padding: 12px 12px 4px;
    }

    .opt {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      box-sizing: border-box;
      padding: 9px 12px;
      border: none;
      background: none;
      color: var(--primary-text-color);
      font: inherit;
      font-size: 14px;
      text-align: left;
      cursor: pointer;
    }
    .opt:hover { background: var(--secondary-background-color, rgba(0, 0, 0, 0.06)); }
    .opt.sel { background: rgba(var(--rgb-primary-color, 98, 0, 238), 0.14); font-weight: 600; }
    .opt-label { flex: 1; min-width: 0; }

    .swatch {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      flex-shrink: 0;
      border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.25));
    }
    /* A colour that brings its own text colour shows the two together. */
    .swatch.pair {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
      line-height: 1;
    }
    .swatch.none {
      border-style: dashed;
      background: transparent;
    }

    .check { color: var(--primary-color); --mdc-icon-size: 18px; }
    .cust-ic { color: var(--secondary-text-color); --mdc-icon-size: 18px; width: 18px; }

    .custom { display: block; width: 100%; margin-top: 8px; }
  `;get _isCustom(){return!!this.value&&!ht(this.value)}get _groups(){return this.ink?[{title:"e_text_color",options:_t.flatMap(e=>e.options.filter(e=>e.ink))},..._t.map(e=>({...e,options:e.options.filter(e=>!e.ink)}))]:_t.map(e=>({...e,options:e.options.filter(e=>!e.ink)}))}_swatch(e){return e.on&&!this.ink?t`<span class="swatch pair" style="background:${e.swatch};color:${e.on}" aria-hidden="true">A</span>`:t`<span class="swatch" style="background:${e.swatch}"></span>`}get _currentLabel(){if(!this.value)return a("e_default",this.hass);const e=ht(this.value);return a(e?e.label:"al_mode_custom",this.hass)}disconnectedCallback(){super.disconnectedCallback(),this._removeOutside()}render(){const e=ht(this.value),n=t`<ha-icon class="check" icon="mdi:check"></ha-icon>`;return t`
      ${this.label?t`<div class="label">${this.label}</div>`:""}
      <button type="button" class="trigger ${this._open?"open":""}" @click=${this._toggle}>
        ${e?this._swatch(e):t`<span class="swatch ${this.value?"":"none"}" style=${this.value?`background:${this.value}`:""}></span>`}
        <span class="value">${this._currentLabel}</span>
        <ha-icon class="chev" icon=${this._open?"mdi:menu-up":"mdi:menu-down"}></ha-icon>
      </button>

      ${this._open?t`
            <div class="panel">
              <button type="button" class="opt ${this.value?"":"sel"}" @click=${()=>this._pick("")}>
                <span class="swatch none"></span>
                <span class="opt-label">${a("e_default_auto",this.hass)}</span>
                ${this.value?"":n}
              </button>
              ${this._groups.map(o=>t`
                  <div class="grp">${a(o.title,this.hass)}</div>
                  ${o.options.map(o=>t`
                      <button type="button" class="opt ${e===o?"sel":""}" @click=${()=>this._pick(o.value)}>
                        ${this._swatch(o)}
                        <span class="opt-label">${a(o.label,this.hass)}</span>
                        ${e===o?n:""}
                      </button>
                    `)}
                `)}
              <button type="button" class="opt ${this._isCustom?"sel":""}" @click=${this._chooseCustom}>
                <ha-icon class="cust-ic" icon="mdi:eyedropper-variant"></ha-icon>
                <span class="opt-label">${a("e_custom_more",this.hass)}</span>
                ${this._isCustom?n:""}
              </button>
            </div>
          `:""}

      ${this._isCustom||this._customOpen?t`
            <ha-selector
              class="custom"
              .hass=${this.hass}
              .selector=${gt}
              .label=${a("e_custom_css",this.hass)}
              .placeholder=${"#ff8800 · rgb(…) · var(--…)"}
              .required=${!1}
              .value=${this._isCustom?this.value:""}
              @value-changed=${this._onCustomInput}
            ></ha-selector>
          `:""}
    `}_toggle(){this._open=!this._open,this._open?(this._outside=e=>{e.composedPath().includes(this)||(this._open=!1,this._removeOutside())},document.addEventListener("click",this._outside,!0)):this._removeOutside()}_removeOutside(){this._outside&&(document.removeEventListener("click",this._outside,!0),this._outside=null)}_pick(e){this._open=!1,this._customOpen=!1,this._removeOutside(),this._emit(e)}_chooseCustom(){this._open=!1,this._customOpen=!0,this._removeOutside()}_onCustomInput(e){e.stopPropagation(),this._customOpen=!0,this._emit(e.detail.value??"")}_emit(e){e!==this.value&&(this.value=e,this.dispatchEvent(new CustomEvent("value-changed",{detail:{value:e},bubbles:!0,composed:!0})))}}customElements.define("materia-color-picker",ft);class vt extends r{static properties={hass:{attribute:!1},value:{attribute:!1},label:{},helper:{},_ready:{state:!0}};static styles=i`
    :host { display: block; }
    .label {
      font-size: 12px;
      color: var(--secondary-text-color);
      padding: 0 0 4px 4px;
    }
    .helper {
      font-size: 12px;
      color: var(--secondary-text-color);
      padding: 4px 4px 0;
    }
  `;connectedCallback(){super.connectedCallback(),this._summon()}async _summon(){if(customElements.get("ha-card-conditions-editor"))this._ready=!0;else{try{const e=await(window.loadCardHelpers?.());e?.createCardElement?.({type:"conditional",conditions:[],card:{type:"markdown",content:"x"}}),await customElements.whenDefined("hui-conditional-card"),await(customElements.get("hui-conditional-card")?.getConfigElement?.())}catch(e){}this._ready=!!customElements.get("ha-card-conditions-editor")}}render(){const e=Array.isArray(this.value)?this.value:[];return this._ready?t`
      ${this.label?t`<div class="label">${this.label}</div>`:""}
      <ha-card-conditions-editor
        .hass=${this.hass}
        .conditions=${e}
        @value-changed=${this._changed}
      ></ha-card-conditions-editor>
      ${this.helper?t`<div class="helper">${this.helper}</div>`:""}
    `:t`
        <ha-selector
          .hass=${this.hass}
          .selector=${{object:{}}}
          .value=${this.value}
          .label=${this.label}
          .helper=${this.helper}
        ></ha-selector>
      `}_changed(e){e.stopPropagation();const t=e.detail?.value;this.dispatchEvent(new CustomEvent("value-changed",{detail:{value:Array.isArray(t)&&t.length?t:void 0},bubbles:!0,composed:!0}))}}customElements.define("materia-conditions-field",vt);const yt={name:"disabled_when",label:"e_disabl_when",helper:"e_card_stays_visibl",conditions:!0},wt={...yt,template:!0};class xt extends r{static properties={hass:{attribute:!1},lovelace:{attribute:!1},_config:{state:!0},_modes:{state:!0}};static styles=i`
    :host { display: block; }

    /* Drag handle for sortable list rows (see editor-helpers sortableList). */
    .drag-handle {
      cursor: grab;
      opacity: 0.5;
      --mdc-icon-size: 20px;
      flex-shrink: 0;
    }
    .drag-handle:active { cursor: grabbing; }

    ha-expansion-panel {
      display: block;
      margin-bottom: 12px;
      border-radius: 12px;
      --expansion-panel-content-padding: 0;
    }

    .section-body {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 8px 16px 16px;
    }

    .field {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    /* HA's ui_action selector ignores the label property, so action fields
       rendered nameless — this caption is ours, above the control. */
    .field-caption {
      font-size: 12px;
      font-weight: 500;
      color: var(--secondary-text-color);
      margin-bottom: -8px;
    }

    .field-helper {
      font-size: 12px;
      color: var(--secondary-text-color);
      padding: 0 16px;
      margin-top: -8px;
    }

    .field-control {
      flex: 1;
      min-width: 0;
    }

    .tpl-toggle {
      flex-shrink: 0;
      color: var(--secondary-text-color);
      --mdc-icon-button-size: 40px;
      --mdc-icon-size: 20px;
    }
    .tpl-toggle.active {
      color: var(--primary-color);
    }
  `;setConfig(e){this._config=e,this._modes??={}}_formData(){return this._config||{}}get _sections(){return[]}_sectionsSignature(){return null}get _sectionsMemo(){const e=this._sectionsSignature(),t=c(this.hass);if(null!==e&&this.__secVal&&this.__secSig===`${e}|${t}`)return this.__secVal;const n=null===e?this._sections:null,a=`${e??JSON.stringify(n)}|${t}`;return this.__secSig===a&&this.__secVal||(this.__secSig=a,this.__secVal=d(n??this._sections,this.hass)),this.__secVal}_stableContext(e,t,n){const a={};for(const[e,o]of Object.entries(t))a[e]=n[o];this.__ctx??={};const o=this.__ctx[e];return o&&Object.keys(a).every(e=>o[e]===a[e])?o:(this.__ctx[e]=a,a)}_modeFor(e,t){const n=this._modes?.[e];return n||(ut(t)?"template":"simple")}_toggleMode(e){const t=this._formData()[e],n=this._modeFor(e,t);this._modes={...this._modes||{},[e]:"template"===n?"simple":"template"}}render(){if(!this.hass||!this._config)return t``;const e=this._formData();return t`
      ${this._sectionsMemo.map((t,n)=>this._renderSection(t,e,n))}
      ${this._renderExtra?this._renderExtra(e):""}
    `}_renderSection(e,n,a){return t`
      <ha-expansion-panel
        outlined
        .header=${e.title}
        .secondary=${e.secondary||""}
        .expanded=${e.expanded??0===a}
      >
        ${e.icon?t`<ha-icon slot="leading-icon" .icon=${e.icon}></ha-icon>`:""}
        <div class="section-body">
          ${(e.fields||[]).map(e=>this._renderField(e,n))}
        </div>
      </ha-expansion-panel>
    `}_renderField(e,n){if(e.render)return t`<div class="field-block">${e.render(n[e.name],n)}</div>`;const o=function(e,t,n){return xe(t,n.name)?t[n.name]:xe(n,"default")?n.default:!n.selector?.boolean&&void 0}(this._config,n,e);this.__displayedFieldValues??=new Map,this.__displayedFieldValues.set(e.name,o);const l=ne(e,this.hass),i=!!e.template,s=i?this._modeFor(e.name,o):"simple",r=e.context?this._stableContext(e.name,e.context,n):void 0;let _,c=e.helper;return i&&"template"===s?_=t`
        <ha-selector
          class="field-control"
          .hass=${this.hass}
          .selector=${bt}
          .value=${o}
          .label=${l}
          .required=${!!e.required}
        ></ha-selector>
      `:e.conditions?(_=t`
        <materia-conditions-field
          class="field-control"
          .hass=${this.hass}
          .value=${o}
          .label=${l}
          .helper=${e.helper}
        ></materia-conditions-field>
      `,c=""):e.color?_=t`
        <materia-color-picker
          class="field-control"
          .hass=${this.hass}
          .label=${l}
          .value=${o||""}
          .ink=${e.name.endsWith("_on")}
        ></materia-color-picker>
      `:je(e)?_=t`
        <materia-action-field
          class="field-control"
          .hass=${this.hass}
          .lovelace=${this.lovelace}
          .selector=${e.selector}
          .value=${o}
        ></materia-action-field>
      `:(_=t`
        <ha-selector
          class="field-control"
          .hass=${this.hass}
          .selector=${e.selector}
          .value=${o}
          .label=${l}
          .helper=${e.helper}
          .context=${r}
          .required=${!!e.required}
        ></ha-selector>
      `,e.selector?.ui_action||(c="")),t`
      ${e.selector?.ui_action?t`<div class="field-caption">${l}</div>`:""}
      <div class="field" @value-changed=${t=>this._fieldChanged(e.name,t)}>
        ${_}
        ${i?t`
              <ha-icon-button
                class="tpl-toggle ${"template"===s?"active":""}"
                .label=${a("template"===s?"e_use_simple":"e_use_template",this.hass)}
                @click=${()=>this._toggleMode(e.name)}
              >
                <ha-icon icon="mdi:code-braces"></ha-icon>
              </ha-icon-button>
            `:""}
      </div>
      ${c?t`<div class="field-helper">${c}</div>`:""}
    `}_fieldChanged(e,t){t.stopPropagation();const n=t.detail?.value;(function(e,t,n,a){return!xe(e,t)&&Object.is(n,a)})(this._config,e,n,this.__displayedFieldValues?.get(e))||(this._hasInkTwin(e)?this._commit(pt(this._config,e,n)):this._setField(e,n))}_hasInkTwin(e){const t=this._sectionsMemo.flatMap(e=>e.fields||[]);return t.some(t=>t.color&&t.name===e)&&t.some(t=>t.color&&t.name===`${e}_on`)}_setField(e,t){const n={...this._config};""===t||null==t?delete n[e]:n[e]=t,this._commit(n)}_commit(e){this._config=e,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}}function kt(e,t){const n=t,o=e?.type||"button",l=ut(e?.icon)?{name:"icon",selector:{template:{}}}:{name:"icon",selector:{icon:{}}},i={name:"variant",label:"e_sub_variant",selector:{select:{mode:"dropdown",options:[{value:"text",label:a("e_text",n)},{value:"tonal",label:a("e_tonal",n)},{value:"filled",label:a("e_filled",n)},{value:"outlined",label:a("e_outlined",n)}]}}},s={name:"type",label:"e_sub_type",selector:{select:{mode:"dropdown",options:[{value:"button",label:a("e_sub_type_button",n)},{value:"toggle",label:a("e_sub_type_toggle",n)},{value:"cycle",label:a("e_sub_type_cycle",n)},{value:"group",label:a("e_sub_type_group",n)}]}}},r=(e,t,n)=>({name:e,label:t,selector:{object:{multiple:!0,label_field:"label",description_field:"icon",fields:n}}}),_={label:{label:a("e_sub_label",n),selector:{text:{}}},icon:{label:a("e_icon",n),selector:{icon:{}}},value:{label:a("e_cycle_value",n),selector:{text:{}}},tap_action:{label:a("sched_action",n),selector:{ui_action:{}}}};return"group"===o?[s,r("buttons","e_group_buttons",{icon:_.icon,label:_.label,tap_action:_.tap_action}),i]:"cycle"===o?[s,r("options","e_cycle_options",{label:_.label,icon:_.icon,value:_.value,tap_action:_.tap_action}),{name:"entity",label:"e_sub_entity",helper:"e_sub_entity_help",selector:{entity:{}}},{name:"attribute",label:"e_cycle_attribute",helper:"e_cycle_attribute_help",selector:{text:{}}},{name:"delay",label:"e_cycle_delay",selector:{number:{min:0,max:5e3,step:100,mode:"box",unit_of_measurement:"ms"}}},i]:"toggle"===o?[s,l,{name:"label",label:"e_sub_label",selector:{text:{}}},{name:"entity",label:"e_sub_entity",helper:"e_sub_entity_help",selector:{entity:{}}},{name:"tap_action",label:"sched_action",selector:{ui_action:{}}}]:[s,l,{name:"label",label:"e_sub_label",selector:{text:{}}},{name:"name",label:"e_label_option",selector:{text:{}}},i,{name:"tap_action",label:"sched_action",selector:{ui_action:{}}}]}function $t(e){const t={...e};"button"===t.type&&delete t.type;for(const e of["label","variant","entity","attribute","name"])""!==t[e]&&null!=t[e]||delete t[e];return t}const St=new Set(["cover"]);function zt(e){if(!e?.entity)return{...e};const t=e.entity.split(".")[0],n={show_sub_buttons:!1,show_stop:!0,show_state:!0,subtitle_inline:!0};return St.has(t)&&(n.show_sub_buttons=!0),"light"!==t&&"cover"!==t||(n.show_slider=!0),{...n,...e}}class Et extends xt{static properties={_expandedButton:{state:!0}};static styles=[xt.styles,i`
      .section-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin: 16px 0 4px;
        font-weight: 600;
        font-size: 14px;
      }
      .button-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .button-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
        cursor: pointer;
      }
      .button-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
      }
      .button-body {
        padding: 8px 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
    `];static getStubConfig(e){const t=Object.keys(e?.states||{}).find(e=>e.startsWith("light."))||"light.example";return{entity:t}}setConfig(e){super.setConfig(e),this._expandedButton??=null}get _followsVacuum(){return!!this._config?.entity?.startsWith("vacuum.")&&m(this._config,this.hass,this)}_formData(){return{variant:"default",..."energy"===this._config?.variant?{max:5e3}:{},...this._config?.entity?.startsWith("vacuum.")?{...ye(this._config),use_vacuum_card:this._followsVacuum}:{},...zt(this._config)}}_sectionsSignature(){return`${this._config?.entity?.split(".")[0]||""}|${this._config?.variant||""}|${this._followsVacuum}`}get _sections(){const e=this._config?.entity?.split(".")[0],t="cover"===e,n="light"===e,a=n||t,o={name:"variant",selector:{select:{mode:"dropdown",options:[{value:"default",label:"e_default"},{value:"energy",label:"e_energy"}]}}};return"energy"===this._config?.variant?this._energySections(o):[{title:"e_content",icon:"mdi:card-text-outline",fields:[o,{name:"entity",selector:{entity:{}}},..."vacuum"===e?[ie,...this._followsVacuum?[]:[le]]:[],{name:"name",template:!0,selector:{text:{}}},{name:"subtitle",template:!0,selector:{text:{}}},{name:"icon",template:!0,selector:{icon:{}},context:{icon_entity:"entity"}},{name:"image",label:"e_image_replac_icon",template:!0,selector:{text:{}}},{name:"fallback_image",label:"e_fallba_image_shown",selector:{text:{}}}]},..."vacuum"!==e||this._followsVacuum?[]:[be({status:!0}),ge({status:!0})],{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"active_state",label:"e_active_state",helper:"e_state_s_consid",selector:{text:{}}},{name:"color",label:"e_active_backgr",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_active_text_icon",color:!0,template:!0,selector:{text:{}}},{name:"show_state",template:!0,selector:{boolean:{}}},{name:"show_last_changed",label:"e_show_last_change",selector:{boolean:{}}},{name:"subtitle_inline",label:"e_subtit_inline_with",selector:{boolean:{}}},...a?[{name:"show_slider",selector:{boolean:{}}}]:[],...n?[{name:"slider_turn_off",label:"e_slider_can_turn",selector:{boolean:{}}}]:[],{name:"show_sub_buttons",selector:{boolean:{}}},...t?[{name:"show_stop",label:"e_show_stop",selector:{boolean:{}}}]:[]]},{title:"e_custom_styles",icon:"mdi:code-braces",fields:[{name:"styles",label:"e_custom_styles_css",helper:"e_custom_styles_help",selector:{template:{}}}]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{default_action:"toggle"}}}]}]}_energySections(e){const t={entity:{filter:{domain:"sensor",device_class:"power"}}};return[{title:"e_content",icon:"mdi:card-text-outline",fields:[e,{name:"grid_entity",label:"e_energy_grid",helper:"e_energy_grid_help",required:!0,selector:t},{name:"grid_export_entity",label:"e_energy_export",helper:"e_energy_export_help",selector:t},{name:"solar_entity",label:"e_energy_solar",selector:t},{name:"battery_entity",label:"e_energy_battery",helper:"e_energy_battery_help",selector:t},{name:"car_entity",label:"e_energy_car",selector:t},{name:"max",label:"e_energy_max",selector:{number:{min:100,step:100,mode:"box",unit_of_measurement:"W"}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"name",template:!0,selector:{text:{}}},{name:"subtitle",template:!0,selector:{text:{}}},{name:"icon",template:!0,selector:{icon:{}}}]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{}}}]}]}_subButtonSchema(e){return kt(e,this.hass)}_renderExtra(){if("energy"===this._config.variant)return"";const e=Array.isArray(this._config.sub_buttons)?this._config.sub_buttons:[];return t`
      <div class="section-header">
        <span>${a("e_custom_subbuttons",this.hass)}</span>
        <ha-icon-button @click=${this._addButton}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>

      ${e.map((e,n)=>t`
          <div class="button-card">
            <div class="button-header" @click=${()=>this._toggleButton(n)}>
              <span>${e.name||e.label||(e.type&&"button"!==e.type?a(`e_sub_type_${e.type}`,this.hass):"")||(e.icon&&!ut(e.icon)?e.icon:a("e_button_n",this.hass,{n:n+1}))}</span>
              <ha-icon-button @click=${e=>{e.stopPropagation(),this._toggleButton(n)}}>
                <ha-icon icon=${this._expandedButton===n?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
              </ha-icon-button>
              <ha-icon-button @click=${e=>{e.stopPropagation(),this._removeButton(n)}}>
                <ha-icon icon="mdi:delete"></ha-icon>
              </ha-icon-button>
            </div>
            ${this._expandedButton===n?t`
                  <div class="button-body">
                    <materia-form
                      .hass=${this.hass}
                      .data=${e}
                      .schema=${d(this._subButtonSchema(e),this.hass)}
                      .computeLabel=${ne}
                      .computeHelper=${ae}
                      @value-changed=${e=>this._subButtonChanged(n,e.detail.value)}
                    ></materia-form>
                  </div>
                `:""}
          </div>
        `)}
    `}_setField(e,t){super._setField(e,"variant"===e&&"default"===t?void 0:we(e,t))}_toggleButton(e){this._expandedButton=this._expandedButton===e?null:e}_addButton(){const e=[...this._config.sub_buttons||[],{icon:"mdi:star"}];this._commit({...this._config,sub_buttons:e}),this._expandedButton=e.length-1}_removeButton(e){const t=[...this._config.sub_buttons||[]];t.splice(e,1),this._expandedButton===e&&(this._expandedButton=null);const n={...this._config};0===t.length?delete n.sub_buttons:n.sub_buttons=t,this._commit(n)}_subButtonChanged(e,t){const n=[...this._config.sub_buttons||[]],a=$t({...n[e],...t});n[e]=a,this._commit({...this._config,sub_buttons:n})}}customElements.define("materia-card-editor",Et);class At extends xt{static properties={_selectedCard:{state:!0},_expandedButton:{state:!0}};static styles=[xt.styles,i`
      .section-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin: 16px 0 4px;
        font-weight: 600;
        font-size: 14px;
      }
      .button-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .button-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
        cursor: pointer;
      }
      .button-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
      }
      .button-body {
        padding: 8px 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .toolbar {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 16px;
        overflow-x: auto;
      }
      .tabs {
        display: flex;
        gap: 4px;
        flex: 1;
        overflow-x: auto;
      }
      .tab {
        padding: 6px 14px;
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 999px;
        font-size: 13px;
        cursor: pointer;
        background: var(--secondary-background-color, transparent);
        color: var(--primary-text-color);
        flex-shrink: 0;
      }
      .tab.selected {
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
        border-color: var(--primary-color);
      }
      .card-actions {
        display: flex;
        gap: 4px;
        margin-top: 8px;
        justify-content: flex-end;
      }
      #editor {
        margin-top: 12px;
      }
    `];setConfig(e){super.setConfig(e),this._selectedCard??=-1,this._expandedButton??=null}_formData(){return{columns:2,...zt(this._config)}}_sectionsSignature(){return this._config?.entity?.split(".")[0]||""}get _sections(){const e=this._config?.entity?.split(".")[0],t="cover"===e,n="light"===e;return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{}}},{name:"name",template:!0,selector:{text:{}}},{name:"subtitle",template:!0,selector:{text:{}}},{name:"icon",template:!0,selector:{icon:{}},context:{icon_entity:"entity"}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"columns",selector:{number:{min:1,max:6,mode:"slider"}}},{name:"color",label:"e_active_backgr",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_active_text_icon",color:!0,template:!0,selector:{text:{}}},{name:"show_state",selector:{boolean:{}}},{name:"show_last_changed",label:"e_show_last_change",selector:{boolean:{}}},{name:"subtitle_inline",label:"e_subtit_inline_with",selector:{boolean:{}}},...n||t?[{name:"show_slider",selector:{boolean:{}}}]:[],...n?[{name:"slider_turn_off",label:"e_slider_can_turn",selector:{boolean:{}}}]:[],{name:"show_sub_buttons",selector:{boolean:{}}},...t?[{name:"show_stop",label:"e_show_stop",selector:{boolean:{}}}]:[]]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{default_action:"toggle"}}}]}]}_subButtonSchema(e){return kt(e,this.hass)}_renderExtra(){const e=this._config.cards||[],n=e.length,o=this._selectedCard,l=o===n,i=o>=0&&o<n,s=Array.isArray(this._config.sub_buttons)?this._config.sub_buttons:[];return t`
      <div class="section-header">
        <span>${a("e_custom_subbuttons",this.hass)}</span>
        <ha-icon-button @click=${this._addSubButton}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>

      ${s.map((e,n)=>t`
          <div class="button-card">
            <div class="button-header" @click=${()=>this._toggleSubButton(n)}>
              <span>${e.name||(e.icon&&!ut(e.icon)?e.icon:a("e_button_n",this.hass,{n:n+1}))}</span>
              <ha-icon-button @click=${e=>{e.stopPropagation(),this._toggleSubButton(n)}}>
                <ha-icon icon=${this._expandedButton===n?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
              </ha-icon-button>
              <ha-icon-button @click=${e=>{e.stopPropagation(),this._removeSubButton(n)}}>
                <ha-icon icon="mdi:delete"></ha-icon>
              </ha-icon-button>
            </div>
            ${this._expandedButton===n?t`
                  <div class="button-body">
                    <materia-form
                      .hass=${this.hass}
                      .data=${e}
                      .schema=${d(this._subButtonSchema(e),this.hass)}
                      .computeLabel=${ne}
                      .computeHelper=${ae}
                      @value-changed=${e=>this._subButtonChanged(n,e.detail.value)}
                    ></materia-form>
                  </div>
                `:""}
          </div>
        `)}

      <div class="section-header"><span>${a("e_cards",this.hass)}</span></div>

      <div class="toolbar">
        <div class="tabs">
          ${e.map((e,n)=>t`
              <div
                class="tab ${o===n?"selected":""}"
                @click=${()=>this._selectedCard=n}
              >${n+1}</div>
            `)}
        </div>
        <ha-icon-button
          class="${l?"selected":""}"
          @click=${()=>this._selectedCard=n}
        >
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>

      <div id="editor">
        ${l?t`
              <hui-card-picker
                .hass=${this.hass}
                .lovelace=${this.lovelace}
                @config-changed=${this._handleCardPicked}
              ></hui-card-picker>
            `:i?t`
              <div class="card-actions">
                <ha-icon-button ?disabled=${0===o} @click=${()=>this._moveCard(-1)}>
                  <ha-icon icon="mdi:arrow-left"></ha-icon>
                </ha-icon-button>
                <ha-icon-button ?disabled=${o===n-1} @click=${()=>this._moveCard(1)}>
                  <ha-icon icon="mdi:arrow-right"></ha-icon>
                </ha-icon-button>
                <ha-icon-button @click=${this._removeCard}>
                  <ha-icon icon="mdi:delete"></ha-icon>
                </ha-icon-button>
              </div>
              <hui-card-element-editor
                .hass=${this.hass}
                .lovelace=${this.lovelace}
                .value=${e[o]}
                @config-changed=${this._handleChildChanged}
              ></hui-card-element-editor>
            `:""}
      </div>
    `}_toggleSubButton(e){this._expandedButton=this._expandedButton===e?null:e}_addSubButton(){const e=[...this._config.sub_buttons||[],{icon:"mdi:star"}];this._commit({...this._config,sub_buttons:e}),this._expandedButton=e.length-1}_removeSubButton(e){const t=[...this._config.sub_buttons||[]];t.splice(e,1),this._expandedButton===e&&(this._expandedButton=null);const n={...this._config};0===t.length?delete n.sub_buttons:n.sub_buttons=t,this._commit(n)}_subButtonChanged(e,t){const n=[...this._config.sub_buttons||[]];n[e]=$t({...n[e],...t}),this._commit({...this._config,sub_buttons:n})}_handleCardPicked(e){e.stopPropagation();const t=[...this._config.cards||[],e.detail.config];this._selectedCard=t.length-1,this._commit({...this._config,cards:t})}_handleChildChanged(e){if(e.stopPropagation(),e.detail.error)return;const t=[...this._config.cards||[]];t[this._selectedCard]=e.detail.config,this._commit({...this._config,cards:t})}_moveCard(e){const t=[...this._config.cards||[]],n=this._selectedCard,a=n+e;if(a<0||a>=t.length)return;const[o]=t.splice(n,1);t.splice(a,0,o),this._selectedCard=a,this._commit({...this._config,cards:t})}_removeCard(){const e=[...this._config.cards||[]];e.splice(this._selectedCard,1),this._selectedCard=Math.max(0,Math.min(this._selectedCard,e.length-1)),0===e.length&&(this._selectedCard=-1),this._commit({...this._config,cards:e})}}customElements.define("materia-room-editor",At);customElements.define("materia-climate-editor",class extends xt{_formData(){const e=Object.fromEntries(["temperature_entity","humidity_entity"].filter(e=>null!=this._config?.[e]).map(e=>[e,h(this._config[e])]));return{...this._config,...e}}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{domain:"climate"}}},{name:"name",template:!0,selector:{text:{}}}]},{title:"e_sensors",icon:"mdi:thermometer",fields:[{name:"temperature_entity",label:"e_curren_temper_sensor",selector:{entity:{multiple:!0,filter:[{domain:"sensor",device_class:"temperature"}]}}},{name:"humidity_entity",label:"e_curren_humidi_sensor",selector:{entity:{multiple:!0,filter:[{domain:"sensor",device_class:"humidity"}]}}},{name:"outdoor_temp_entity",label:"e_outdoo_temper_sensor",selector:{entity:{domain:"sensor"}}}]},{title:"e_behavior",icon:"mdi:tune",fields:[{name:"step",default:.5,selector:{number:{min:.5,max:5,step:.5,mode:"box"}}}]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{default_action:"more-info"}}}]}]}});customElements.define("materia-humidifier-editor",class extends xt{_formData(){return{show_modes:!0,...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:air-humidifier",fields:[{name:"entity",required:!0,selector:{entity:{domain:"humidifier"}}},{name:"name",label:"e_name_option",template:!0,selector:{text:{}}},{name:"humidity_entity",label:"e_extern_humidi_sensor",selector:{entity:{domain:"sensor"}}}]},{title:"e_behavior",icon:"mdi:tune",fields:[{name:"step",label:"e_humidi_step_option",selector:{number:{min:1,max:20,step:1,mode:"box"}}},{name:"show_modes",label:"e_show_device_modes",default:!0,selector:{boolean:{}}},{name:"tap_action",label:"e_card_action",selector:{ui_action:{}}}]}]}});customElements.define("materia-weather-editor",class extends xt{_formData(){return{show_temperature:!0,...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{domain:"weather"}}},{name:"name",template:!0,selector:{text:{}}},{name:"icon",template:!0,selector:{icon:{}},context:{icon_entity:"entity"}}]},{title:"e_sensors",icon:"mdi:water-percent",fields:[{name:"show_temperature",label:"e_show_temper",selector:{boolean:{}}},{name:"temperature_entity",label:"e_temper_sensor_option",selector:{entity:{domain:"sensor",device_class:"temperature"}}},{name:"humidity_entity",label:"e_humidi_sensor",selector:{entity:{domain:"sensor"}}}]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{default_action:"more-info"}}}]}]}});const jt={right:-45,left:45,none:0};customElements.define("materia-weather-tile-editor",class extends xt{_formData(){const e={show_minmax:!1,size:10,mirror:!1,tilt:-45,...this._config};return"number"!=typeof e.tilt&&(e.tilt=jt[e.tilt]??-45),e}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{domain:"weather"}}},{name:"moon_entity",label:"e_moon_phase_sensor",selector:{entity:{domain:"sensor"}}},{name:"temperature_entity",label:"e_temper_sensor_option",selector:{entity:{domain:"sensor",device_class:"temperature"}}},{name:"icon",label:"e_custom_icon_overri",template:!0,selector:{icon:{}},context:{icon_entity:"entity"}}]},{title:"e_min_max",icon:"mdi:thermometer-lines",fields:[{name:"show_minmax",label:"e_show_min_max",selector:{boolean:{}}},{name:"high_entity",label:"e_high_sensor_option",selector:{entity:{domain:"sensor"}}},{name:"low_entity",label:"e_low_sensor_option",selector:{entity:{domain:"sensor"}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"size",label:"e_size_10_fill",selector:{number:{min:1,max:10,step:1,mode:"slider"}}},{name:"tilt",label:"e_tilt",selector:{number:{min:-45,max:45,step:5,mode:"slider",unit_of_measurement:"°"}}},{name:"mirror",label:"e_mirror_tilt",selector:{boolean:{}}},{name:"color",label:"e_background",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_text_temper",color:!0,template:!0,selector:{text:{}}},{name:"minmax_color",label:"e_min_max_color",color:!0,template:!0,selector:{text:{}}}]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{default_action:"more-info"}}}]}]}});customElements.define("materia-weather-hero-editor",class extends xt{_formData(){return{show_condition:!0,show_icon:!0,show_feels_like:!0,show_minmax:!0,...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{domain:"weather"}}},{name:"moon_entity",label:"e_moon_phase_sensor",selector:{entity:{domain:"sensor"}}},{name:"temperature_entity",label:"e_real_temper_sensor",selector:{entity:{domain:"sensor",device_class:"temperature"}}},{name:"feels_like_entity",label:"e_feels_like_sensor",selector:{entity:{domain:"sensor"}}},{name:"show_condition",label:"e_show_condit_text",selector:{boolean:{}}},{name:"show_icon",label:"e_show_condit_glyph",selector:{boolean:{}}},{name:"show_feels_like",label:"e_show_feels_like",selector:{boolean:{}}}]},{title:"e_night_day",icon:"mdi:thermometer-lines",fields:[{name:"show_minmax",label:"e_show_night_day",selector:{boolean:{}}},{name:"low_entity",label:"e_low_sensor_option",selector:{entity:{domain:"sensor"}}},{name:"high_entity",label:"e_high_sensor_option",selector:{entity:{domain:"sensor"}}},{name:"night_label",label:"e_night_label",selector:{text:{}}},{name:"day_label",label:"e_day_label",selector:{text:{}}},{name:"separator",label:"e_wh_separator",selector:{text:{}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"color_on",label:"e_text_color",color:!0,template:!0,selector:{text:{}}}]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{default_action:"more-info"}}}]}]}});customElements.define("materia-forecast-daily-editor",class extends xt{_formData(){return{days:10,show_hourly:!0,show_precipitation:!0,...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{domain:"weather"}}},{name:"moon_entity",label:"e_moon_phase_sensor",selector:{entity:{domain:"sensor"}}},{name:"days",label:"e_days_shown",selector:{number:{min:3,max:15,step:1,mode:"slider"}}},{name:"show_hourly",label:"e_tap_day_expand",selector:{boolean:{}}},{name:"show_precipitation",label:"e_show_precip_chance",selector:{boolean:{}}},{name:"min_precipitation",default:10,label:"e_hide_below",selector:{number:{min:0,max:100,step:5,mode:"box"}}},{name:"today_label",label:"e_label_for_today",selector:{text:{}}}]}]}});customElements.define("materia-forecast-hourly-editor",class extends xt{_formData(){return{hours:24,show_header:!0,show_precipitation:!0,...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{domain:"weather"}}},{name:"moon_entity",label:"e_moon_phase_sensor",selector:{entity:{domain:"sensor"}}},{name:"name",label:"e_header_title",selector:{text:{}}},{name:"show_header",label:"e_show_header",selector:{boolean:{}}},{name:"hours",label:"e_hours_shown",selector:{number:{min:6,max:48,step:1,mode:"slider"}}},{name:"show_precipitation",label:"e_show_precip_chance",selector:{boolean:{}}},{name:"min_precipitation",default:10,label:"e_hide_below",selector:{number:{min:0,max:100,step:5,mode:"box"}}}]}]}});const Tt=(e,t)=>e.dispatchEvent(new CustomEvent("value-changed",{detail:{value:t},bubbles:!0,composed:!0})),Ct=i`
  :host {
    display: block;
  }
  .stack {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .caption {
    font-size: 12px;
    font-weight: 500;
    color: var(--secondary-text-color);
  }
  ha-selector {
    display: block;
  }
`;class Lt extends r{static properties={hass:{attribute:!1},items:{attribute:!1},schema:{attribute:!1},itemLabel:{attribute:!1},toForm:{attribute:!1},fromForm:{attribute:!1},newItem:{attribute:!1},itemExtra:{attribute:!1},addLabel:{type:String},fixed:{type:Boolean},min:{type:Number},_expanded:{state:!0}};static styles=[Ct,i`
      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-weight: 600;
        font-size: 14px;
      }
      .item {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .item-head {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .item-head span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .item-body {
        padding: 8px 12px 12px;
      }
      .drag-handle {
        cursor: grab;
        opacity: 0.5;
        --mdc-icon-size: 20px;
      }
    `];get _items(){return Array.isArray(this.items)?this.items:[]}_write(e){Tt(this,e)}updated(e){super.updated?.(e),e.has("_expanded")&&this.dispatchEvent(new CustomEvent("item-expanded",{detail:{index:this._expanded??null},bubbles:!0,composed:!0}))}_add(){const e=[...this._items,this.newItem?this.newItem():{}];this._expanded=e.length-1,this._write(e)}_remove(e){const t=[...this._items];t.length<=(this.min??0)||(t.splice(e,1),this._expanded===e&&(this._expanded=null),this._write(t))}_move(e,t){const n=[...this._items],[a]=n.splice(e,1);n.splice(t,0,a),this._expanded===e&&(this._expanded=t),this._write(n)}_replace(e,t){const n=[...this._items];n[e]=t,this._write(n)}_update(e,t){const n=[...this._items],a=n[e];n[e]=this.fromForm?this.fromForm(a,t):{...a,...t},this._write(n)}render(){if(!this.hass)return s;const e=this._items;return t`
      <div class="head">
        <span>${n(this.addLabel,this.hass)??""}</span>
        ${this.fixed?s:t`<ha-icon-button .label=${a("e_add",this.hass)} @click=${this._add}><ha-icon icon="mdi:plus"></ha-icon></ha-icon-button>`}
      </div>
      ${oe((e,t)=>this._move(e,t),e.map((n,a)=>t`<div class="item">
            <div class="item-head">
              <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
              <span>${(this.itemLabel?this.itemLabel(n):"")||`${a+1}`}</span>
              <ha-icon-button @click=${()=>this._expanded=this._expanded===a?null:a}>
                <ha-icon icon=${this._expanded===a?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
              </ha-icon-button>
              ${this.fixed?s:t`<ha-icon-button .disabled=${e.length<=(this.min??0)} @click=${()=>this._remove(a)}><ha-icon icon="mdi:delete"></ha-icon></ha-icon-button>`}
            </div>
            ${this._expanded===a?t`<div class="item-body">
                  <materia-form
                    .hass=${this.hass}
                    .data=${this.toForm?this.toForm(n):n}
                    .schema=${d("function"==typeof this.schema?this.schema(n):this.schema,this.hass)}
                    .computeLabel=${ne}
                    .computeHelper=${ae}
                    @value-changed=${e=>{e.stopPropagation(),this._update(a,e.detail.value)}}
                  ></materia-form>
                  ${this.itemExtra?this.itemExtra(n,e=>this._replace(a,e)):s}
                </div>`:s}
          </div>`))}
    `}}customElements.define("materia-item-list-editor",Lt);const Ot=(e,n,a,{schema:o,itemLabel:l,toForm:i,fromForm:s,newItem:r,min:_,addLabel:c})=>t`
  <materia-item-list-editor
    .hass=${e.hass}
    .items=${Array.isArray(a)?a:[]}
    .schema=${o}
    .itemLabel=${l}
    .toForm=${i}
    .fromForm=${s}
    .newItem=${r}
    .min=${_}
    addLabel=${c}
    @value-changed=${t=>{t.stopPropagation(),e._setField(n,t.detail.value.length?t.detail.value:void 0)}}
  ></materia-item-list-editor>
`,Ft=[{name:"name",label:"e_name",selector:{text:{}}},{name:"image",label:"e_logo_url",selector:{text:{}}},{name:"tap_action",label:"sched_action",selector:{ui_action:{default_action:"perform-action"}}}],Bt={},Dt={select:{multiple:!0,custom_value:!0,options:["media_album_name","media_title","media_channel","media_artist","media_series_title","source","state"]}};function Pt(e,n,o="stations",l=!1){return t`<materia-item-list-editor
    .hass=${e.hass}
    .items=${n??[]}
    .schema=${l?(i=e.hass,Bt[i?.locale?.language??""]??=[...Ft.slice(0,2),{name:"icon",label:a("ed_tile_icon",i),selector:{icon:{}}},{name:"match",label:a("ed_tile_match",i),selector:{select:{multiple:!0,custom_value:!0,options:[]}}},Ft[2]]):Ft}
    .itemLabel=${e=>e?.name}
    .toForm=${l?x:k}
    .fromForm=${l?$:S}
    .newItem=${()=>({name:""})}
    addLabel=${"stations"===o?"media_stations":"e_items"}
    @value-changed=${t=>{t.stopPropagation(),e._setField(o,t.detail.value?.length?t.detail.value:void 0)}}
  ></materia-item-list-editor>`;var i}function Mt(e,n,a,o="ed_menu_items"){const l=e.hass;return t`<materia-item-list-editor
    .hass=${l}
    .items=${Array.isArray(n)?n:[]}
    .schema=${e=>Ht(l,z(e).type)}
    .itemLabel=${e=>It(e,l)}
    .toForm=${z}
    .fromForm=${E}
    .newItem=${()=>({})}
    addLabel=${o}
    @value-changed=${e=>{e.stopPropagation(),a(e.detail.value?.length?e.detail.value:void 0)}}
  ></materia-item-list-editor>`}const It=(e,t)=>{const n=z(e);return"divider"===n.type?a("ed_menu_divider",t):"all"===n.type?a("ed_menu_all",t):n.name||t?.states?.[n.entity]?.attributes?.friendly_name||n.entity||a("ed_menu_switch",t)},Wt={},Ht=(e,t)=>Wt[`${e?.locale?.language??""}|${t}`]??=[{name:"type",label:a("ed_menu_item_type",e),selector:{select:{mode:"dropdown",options:[{value:"entity",label:a("ed_menu_switch",e)},{value:"divider",label:a("ed_menu_divider",e)},{value:"all",label:a("ed_menu_all",e)}]}}},..."entity"===t?[{name:"entity",label:a("ed_menu_entity",e),selector:{entity:{domain:["media_player","input_boolean","switch","light","fan"]}}},{name:"name",label:a("ed_power_name",e),selector:{text:{}}},{name:"in_all",label:a("ed_menu_in_all",e),selector:{boolean:{}}}]:[]];function Vt(e,n,o=!1){const l=e.hass;return t`<materia-item-list-editor
    .hass=${l}
    .items=${Array.isArray(n)?n:n?[n]:[]}
    .schema=${Nt(l,o)}
    .itemLabel=${e=>e?.text||e?.entity}
    .toForm=${y}
    .fromForm=${w}
    .newItem=${()=>({text:""})}
    addLabel=${a("ed_alerts",l)}
    @value-changed=${t=>{t.stopPropagation();const n={...e._config};delete n.alert,t.detail.value?.length?n.alerts=t.detail.value:delete n.alerts,e._commit(n)}}
  ></materia-item-list-editor>`}const Rt={},Nt=(e,t)=>Rt[`${e?.locale?.language??""}|${t}`]??=[{name:"entity",label:a("ed_alert_entity",e),selector:{entity:{}}},{name:"state",label:a("ed_alert_state",e),selector:{select:{multiple:!0,custom_value:!0,options:[]}}},{name:"text",label:a("ed_alert_text",e),selector:{text:{}}},{name:"icon",selector:{icon:{}}},...t?[{name:"severity",label:a("ed_alert_severity",e),selector:{select:{mode:"dropdown",options:["error","warning","info"].map(t=>({value:t,label:a(`ed_alert_${t}`,e)}))}}}]:[],{name:"color",label:a("ed_alert_color",e),selector:{text:{}}},{name:"color_on",label:a("ed_alert_color_on",e),selector:{text:{}}},{name:"tap_action",label:a("ed_alert_action",e),selector:{ui_action:{}}}],Gt=[{name:"icon",label:"e_icon",selector:{icon:{}}},{name:"label",label:"e_label",selector:{text:{}}},{name:"tap_action",label:"sched_action",selector:{ui_action:{default_action:"perform-action"}}}],qt={shuffle:"media_shuffle",repeat:"media_repeat",volume:"media_volume"};class Kt extends r{static properties={hass:{attribute:!1},value:{attribute:!1}};static styles=[Ct,i`
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .chip {
        height: 32px;
        padding: 0 12px 0 8px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.2));
        background: none;
        color: var(--primary-text-color);
        font: inherit;
        font-size: 14px;
        cursor: pointer;
      }
      .chip ha-icon {
        --mdc-icon-size: 18px;
        visibility: hidden;
      }
      .chip[aria-pressed="true"] {
        background: var(--md-sys-color-secondary-container, rgba(var(--rgb-primary-color, 3, 169, 244), 0.15));
        color: var(--md-sys-color-on-secondary-container, var(--primary-text-color));
        border-color: transparent;
      }
      .chip[aria-pressed="true"] ha-icon {
        visibility: visible;
      }
    `];_emit(e){Tt(this,JSON.stringify(e)===JSON.stringify(p)?void 0:e)}render(){if(!this.hass)return s;const e=u(this.value),n=t=>e.some(e=>v(e)===t);return t`<div class="stack">
      <div class="chips" role="group" aria-label=${a("e_buttons",this.hass)}>
        ${Object.entries(qt).map(([e,o])=>t`<button
            class="chip"
            aria-pressed=${n(e)?"true":"false"}
            @click=${()=>this._emit(b(this.value,e,!n(e)))}
          ><ha-icon icon="mdi:check"></ha-icon>${a(o,this.hass)}</button>`)}
      </div>
      <materia-item-list-editor
        .hass=${this.hass}
        .items=${g(this.value)}
        .schema=${Gt}
        .itemLabel=${e=>e?.label||e?.icon}
        .newItem=${()=>({icon:"mdi:gesture-tap"})}
        addLabel="e_own_buttons"
        @value-changed=${e=>{e.stopPropagation(),this._emit(f(this.value,e.detail.value))}}
      ></materia-item-list-editor>
    </div>`}}customElements.define("materia-toolbar-buttons-editor",Kt);const Ut=[{name:"entity",required:!0,selector:{entity:{domain:"sensor"}}},{name:"label",label:"e_label",selector:{text:{}}},{name:"icon",selector:{icon:{}}}],Zt=["grass","tree","weed"],Jt=[{value:"wind",label:"wm_wind"},{value:"uv",label:"wm_uv_index"},{value:"aqi",label:"wm_air_quality"},{value:"pollen",label:"wm_pollen"},{value:"precipitation",label:"wm_precipitation"},{value:"sun",label:"wm_sunrise_sunset"},{value:"visibility",label:"wm_visibility"},{value:"humidity",label:"wm_humidity"},{value:"pressure",label:"wm_pressure"}],Qt={pollen:{variant:"gauges",max_shown:4}};customElements.define("materia-weather-metric-editor",class extends xt{_formData(){return{metric:"wind",...Qt[this._config?.metric],...this._config}}_pollen(){const e=this._config??{};return e.entities?.length?e.entities.map(e=>"string"==typeof e?{entity:e}:e):Zt.filter(t=>e[`${t}_entity`]).map(t=>({entity:e[`${t}_entity`],...e[`${t}_label`]?{label:e[`${t}_label`]}:{}}))}_pollenField(){return Ot(this,"entities",this._pollen(),{schema:Ut,itemLabel:e=>e?.label||this.hass?.states[e?.entity]?.attributes?.friendly_name||e?.entity,newItem:()=>({}),addLabel:"e_pollen_sensor"})}_setField(e,t){if("entities"!==e)return super._setField(e,t);const n={...this._config};for(const e of Zt)delete n[`${e}_entity`],delete n[`${e}_label`];t?.length?n.entities=t:delete n.entities,this._commit(n)}_sectionsSignature(){return this._config?.metric||""}get _sections(){const e=this._config?.metric,t={title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"metric",required:!0,selector:{select:{mode:"dropdown",options:Jt}}},..."sun"!==e&&"pollen"!==e?[{name:"entity",label:"e_weathe_entity",selector:{entity:{domain:"weather"}}},{name:"sensor",label:"e_sensor_overri_option",selector:{entity:{domain:"sensor"}}}]:[],{name:"name",label:"e_title",selector:{text:{}}},{name:"icon",label:"e_header_icon_overri",selector:{icon:{}}}]},n={title:"e_options",icon:"mdi:tune",fields:[]};"wind"===e&&n.fields.push({name:"unit",label:"e_unit_conver_from",selector:{select:{mode:"dropdown",options:[{value:"km/h",label:"km/h"},{value:"m/s",label:"m/s"},{value:"mph",label:"mph"},{value:"kn",label:"e_knots"},{value:"bft",label:"Beaufort"}]}}},{name:"bearing_entity",label:"e_bearin_sensor_option",selector:{entity:{domain:"sensor"}}},{name:"from_label",label:"e_from_label",selector:{text:{}}}),"humidity"===e&&n.fields.push({name:"dew_entity",label:"e_dew_point_sensor",selector:{entity:{domain:"sensor"}}},{name:"dew_label",label:"e_dew_point_label",selector:{text:{}}}),"pressure"===e&&n.fields.push({name:"min",label:"e_gauge_min",selector:{number:{mode:"box"}}},{name:"max",label:"e_gauge_max",selector:{number:{mode:"box"}}}),"precipitation"===e&&n.fields.push({name:"total_label",label:"e_subtit_when_rainin",selector:{text:{}}},{name:"none_label",label:"e_none_expect_label",selector:{text:{}}}),"sun"===e&&n.fields.push({name:"sun_entity",label:"e_sun_entity",selector:{entity:{domain:"sun"}}},{name:"moon_entity",label:"e_moon_phase_sensor2",selector:{entity:{domain:"sensor"}}}),"pollen"===e&&n.fields.push({name:"entities",render:()=>this._pollenField()},{name:"variant",label:"e_variant",selector:{select:{mode:"dropdown",options:[{value:"gauges",label:"e_gauges_wide"},{value:"small",label:"e_small_dot_list"}]}}},{name:"max_shown",label:"e_max_specie_shown",selector:{number:{min:1,max:6,step:1,mode:"slider"}}},{name:"hide_inactive",label:"e_hide_specie_at",selector:{boolean:{}}},{name:"max",label:"e_scale_max_for",selector:{number:{min:1,max:10,mode:"box"}}});const a={title:"e_appearance",icon:"mdi:palette-outline",fields:[..."wind"===e?[{name:"shape_color",label:"e_shape_color",color:!0,selector:{text:{}}}]:[],{name:"color",label:"e_tile_color",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_text_color",color:!0,template:!0,selector:{text:{}}}]},o={title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{default_action:"more-info"}}}]};return n.fields.length?[t,n,a,o]:[t,a,o]}});const Xt=[{value:"minmax",label:"e_high_low"},{value:"wind",label:"wm_wind"},{value:"humidity",label:"wm_humidity"},{value:"uv",label:"wm_uv_index"},{value:"precipitation",label:"wm_precipitation"},{value:"pressure",label:"wm_pressure"},{value:"pollen",label:"e_pollen_worst_specie"},{value:"aqi",label:"wm_air_quality"}];class Yt extends xt{_formData(){return{metrics:["minmax"],hide_quiet:!0,show_chevron:"navigate"===this._config?.tap_action?.action,...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{domain:"weather"}}},{name:"moon_entity",label:"e_moon_phase_sensor",selector:{entity:{domain:"sensor"}}},{name:"temperature_entity",label:"e_real_temper_sensor",selector:{entity:{domain:"sensor",device_class:"temperature"}}},{name:"metrics",label:"e_subtit_metric_condit",selector:{select:{multiple:!0,mode:"list",options:Xt}}},{name:"sort_by_severity",label:"e_sort_metric_worst",selector:{boolean:{}}},{name:"max_metrics",label:"e_max_metric_on",selector:{number:{min:1,max:8,step:1,mode:"box"}}},{name:"show_metric_icons",label:"e_show_metric_icons",selector:{boolean:{}}},{name:"pollen_entities",label:"e_pollen_sensor_for",selector:{entity:{domain:"sensor",multiple:!0}}},{name:"aqi_entity",label:"e_aqi_sensor_for",selector:{entity:{domain:"sensor"}}},{name:"hide_quiet",label:"ed_glance_hide_quiet",selector:{boolean:{}}},{name:"alerts_entity",label:"ed_glance_alerts_entity",selector:{entity:{domain:["binary_sensor","sensor"]}}},{name:"alert",label:"e_alert_text_templa",template:!0,selector:{text:{}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"color",label:"e_background",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_text_color",color:!0,template:!0,selector:{text:{}}}]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{default_action:"more-info"}}},{name:"show_chevron",label:"e_wg_chevron",selector:{boolean:{}}}]}]}get _priority(){return this._config?.priority??["precipitation","pollen","aqi"]}_movePrio(e,t){const n=[...this._priority],[a]=n.splice(e,1);n.splice(t,0,a),this._commit({...this._config,priority:n})}_removePrio(e){const t=[...this._priority];t.splice(e,1),this._commit({...this._config,priority:t})}_renderExtra(){const e=this._priority,o=Xt.filter(t=>!e.includes(t.value));return t`
      <div class="prio-header">${a("e_tiebreak",this.hass)}</div>
      ${oe((e,t)=>this._movePrio(e,t),e.map((e,a)=>t`
          <div class="prio-row">
            <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
            <span>${n(Xt.find(t=>t.value===e)?.label,this.hass)??e}</span>
            <ha-icon-button @click=${()=>this._removePrio(a)}>
              <ha-icon icon="mdi:delete"></ha-icon>
            </ha-icon-button>
          </div>
        `))}
      ${o.length?t`<ha-form
            .hass=${this.hass}
            .data=${{}}
            .schema=${d([{name:"add",label:"e_add_metric_priori",selector:{select:{mode:"dropdown",options:o}}}],this.hass)}
            .computeLabel=${ne}
            .computeHelper=${ae}
            @value-changed=${t=>{const n=t.detail.value?.add;n&&this._commit({...this._config,priority:[...e,n]})}}
          ></ha-form>`:""}
    `}}Yt.styles=[xt.styles,i`
    .prio-header {
      margin-top: 16px;
      font-weight: 600;
      font-size: 14px;
    }
    .prio-row {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 2px 4px 2px 8px;
      border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
      border-radius: 10px;
      margin-top: 6px;
      font-size: 13px;
    }
    .prio-row span {
      flex: 1;
    }
    .prio-row .drag-handle {
      cursor: grab;
      opacity: 0.6;
    }
  `],customElements.define("materia-weather-glance-editor",Yt);customElements.define("materia-alerts-editor",class extends xt{_formData(){return{show:"all",...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:alert-outline",fields:[{name:"entity",required:!0,label:"ed_alerts_entity",selector:{entity:{domain:["binary_sensor","sensor"]}}},{name:"show",label:"ed_alerts_show",selector:{select:{mode:"dropdown",options:[{value:"all",label:"ed_alerts_show_all"},{value:"active",label:"ed_alerts_show_active"}]}}},{name:"max",label:"ed_alerts_max",selector:{number:{min:1,max:10,step:1,mode:"box"}}},{name:"expanded",label:"ed_alerts_expanded",selector:{boolean:{}}}]}]}});const en=["on","off","below","above","is","is_not","unavailable","custom"],tn=new Set(["below","above","is","is_not"]),nn=e=>tn.has(e);function an(e){const t=e?.conditions;if(!Array.isArray(t)||0===t.length)return{when:"on"};if(1!==t.length)return{when:"custom"};const[n]=t,a=n.entity??n.entity_id;return!n||a!==e.entity||n.attribute?{when:"custom"}:"numeric_state"===(n.condition??"state")?null!=n.below&&null==n.above?{when:"below",value:n.below}:null!=n.above&&null==n.below?{when:"above",value:n.above}:{when:"custom"}:n.condition&&"state"!==n.condition?{when:"custom"}:null==n.state_not||Array.isArray(n.state_not)?null==n.state||Array.isArray(n.state)?{when:"custom"}:["on","off","unavailable"].includes(n.state)?{when:n.state}:{when:"is",value:n.state}:{when:"is_not",value:n.state_not}}const on={},ln=[{domain:"sensor",device_class:"battery"},{domain:"binary_sensor",device_class:"battery"}],sn=e=>"vacuum"===e?.type||"battery"===e?.type?e.type:"rule",rn=["conditions","name","secondary","action","action_label","action2","action2_label"],_n=["use_vacuum_card","brand","errors_only",...ve.map(e=>e.name)],cn=(e,t,n)=>{const{when:a,value:o,...l}=t,i={...e,...l};if("battery"===i.type){for(const e of[...rn,..._n,"entity"])delete i[e];"battery"!==e?.type&&(i.all=!1),!1===i.all?delete i.exclude:(delete i.all,delete i.entities),i.custom=(i.custom??[]).filter(e=>e?.entity);for(const e of["entities","exclude","custom"])i[e]?.length||delete i[e];20===Number(i.below)&&delete i.below}else if("vacuum"!==i.type){delete i.type;for(const e of _n)delete i[e];if(a&&"custom"!==a){const e=function(e,t,n){if(!e||!en.includes(t)||"custom"===t)return null;if("below"===t||"above"===t){const a=Number(n);return Number.isFinite(a)&&""!==n&&null!=n?[{condition:"numeric_state",entity:e,[t]:a}]:null}return"is"===t||"is_not"===t?null==n||""===n?null:[{condition:"state",entity:e,["is"===t?"state":"state_not"]:String(n)}]:[{condition:"state",entity:e,state:t}]}(i.entity,a,o);e?i.conditions=e:delete i.conditions}}null==e?.use_vacuum_card&&i.use_vacuum_card===n&&delete i.use_vacuum_card;for(const e of Object.keys(i))(""===i[e]||null==i[e]||"consumable_entities"===e&&!i[e].length)&&delete i[e];return"none"===i.action?.action&&delete i.action,"none"===i.action2?.action&&delete i.action2,i},dn=e=>"later"===e?.mode?"later":"frame"===e?.layout||e?.card&&null==e?.layout?"frame":"vertical"===e?.layout?"vertical":"horizontal";customElements.define("materia-attention-editor",class extends xt{_formData(){return{..."frame"===dn(this._config)?{return_seconds:10}:{},...this._config,show_as:dn(this._config)}}_setField(e,t){if("show_as"!==e)return super._setField(e,t);const n={...this._config};delete n.mode,delete n.layout,"later"===t?n.mode="later":t&&"horizontal"!==t&&(n.layout=t),this._commit(n)}get _sections(){const e=dn(this._config),n="later"===e,a="frame"===e,o=!!this._config?.rules_from;return[{title:"ed_att_sec_show",icon:"mdi:view-carousel-outline",fields:[{name:"show_as",label:"ed_att_show_as",selector:{select:{mode:"dropdown",options:[{value:"horizontal",label:"ed_att_layout_horizontal"},{value:"vertical",label:"ed_att_layout_vertical"},{value:"frame",label:"ed_att_layout_frame"},{value:"later",label:"ed_att_mode_later"}]}}},{name:"heading",label:a?"ed_att_heading_frame":"ed_att_heading",helper:a?void 0:"ed_att_heading_help",selector:{text:{}}},...a?[{name:"card",render:e=>t`<materia-card-slot-editor
                    .hass=${this.hass}
                    .lovelace=${this.lovelace}
                    .card=${e}
                    .label=${"ed_att_frame_help"}
                    @value-changed=${e=>{e.stopPropagation(),super._setField("card",e.detail.value||void 0)}}
                  ></materia-card-slot-editor>`},{name:"return_seconds",label:"ed_att_return",selector:{number:{min:0,max:600,step:1,mode:"box"}}}]:[]]},{title:"ed_att_items",icon:"mdi:format-list-checks",expanded:!0,fields:[{name:"rules_from",label:n?"ed_att_rules_from":"ed_att_rules_from_now",helper:n?"ed_att_rules_from_help":"ed_att_rules_from_now_help",selector:{select:{mode:"dropdown",custom_value:!0,options:[...A.keys()].filter(e=>e!==this._config?.id)}}},...n||o?[]:[{name:"items",render:e=>this._itemsField(e)},{name:"id",label:"ed_att_id",helper:"ed_att_id_help",selector:{text:{}}}]]},...n?[]:[{title:"ed_att_sec_later",icon:"mdi:clock-outline",fields:[{name:"later_hours",label:"ed_att_later_hours",selector:{number:{min:1,max:168,step:1,mode:"box"}}}]}]]}_previewItem(e){this._previewIndex=e;const t=null==e?null:(this._config?.items??[])[e]??null;window.dispatchEvent(new CustomEvent(j,{detail:{rule:t}}))}disconnectedCallback(){super.disconnectedCallback(),window.dispatchEvent(new CustomEvent(j,{detail:{rule:null}}))}updated(e){super.updated?.(e),e.has("_config")&&null!=this._previewIndex&&this._previewItem(this._previewIndex)}_itemsField(e){const n=this.hass,o=e=>"vacuum"===sn(e)&&!!m(e,n,this);return t`<materia-item-list-editor
      .hass=${n}
      .items=${Array.isArray(e)?e:[]}
      .schema=${e=>((e,t,n,o="",l=!1,i=!0,s=!1)=>on[`${e?.locale?.language??""}|${t}|${n}|${nn(n)?o:""}|${l}|${i}|${s}`]??=[{name:"type",label:a("ed_att_kind",e),selector:{select:{mode:"dropdown",options:[{value:"rule",label:a("ed_att_kind_rule",e)},{value:"vacuum",label:a("ed_att_kind_vacuum",e)},{value:"battery",label:a("ed_att_kind_battery",e)}]}}},..."battery"===t?[{name:"all",label:a("ed_att_bat_all",e),selector:{boolean:{}}},i?{name:"exclude",label:a("ed_att_bat_exclude",e),selector:{entity:{multiple:!0,filter:ln}}}:{name:"entities",label:a("ed_att_bat_entities",e),selector:{entity:{multiple:!0,filter:ln}}},{name:"below",label:a("ed_att_bat_below",e),selector:{number:{min:1,max:100,step:1,mode:"box"}}},{name:"for_minutes",label:a("ed_att_for",e),selector:{number:{min:1,max:1440,step:1,mode:"box"}}},{name:"level",label:a("ed_att_level",e),selector:{select:{mode:"dropdown",options:[{value:"urgent",label:a("ed_att_level_urgent",e)},{value:"warning",label:a("ed_att_level_warning",e)},{value:"info",label:a("ed_att_level_info",e)}]}}},{name:"icon",selector:{icon:{}}},{name:"later",label:a("ed_att_later",e),selector:{boolean:{}}},...l?[{name:"later_hours",label:a("ed_att_later_hours_item",e),selector:{number:{min:1,max:168,step:1,mode:"box"}}}]:[],{name:"custom",label:a("ed_att_bat_custom",e),selector:{object:{multiple:!0,label_field:"name",description_field:"entity",fields:{entity:{label:a("ed_att_bat_custom_entity",e),required:!0,selector:{entity:{filter:ln}}},name:{label:a("ed_att_name",e),selector:{text:{}}},secondary:{label:a("ed_att_bat_custom_detail",e),selector:{text:{}}}}}}}]:"vacuum"===t?[{name:"entity",label:a("ed_att_vacuum",e),selector:{entity:{domain:"vacuum"}}},ie,...s?[]:[{...le,label:a("ed_att_brand",e)}],{name:"errors_only",label:a("ed_att_errors_only",e),selector:{boolean:{}}},{name:"later",label:a("ed_att_later",e),selector:{boolean:{}}},...l?[{name:"later_hours",label:a("ed_att_later_hours_item",e),selector:{number:{min:1,max:168,step:1,mode:"box"}}}]:[],...s?[]:[{type:"expandable",name:"",flatten:!0,title:a("e_entity_overri",e),icon:"mdi:link-variant",schema:ve}]]:[{name:"entity",label:a("ed_att_entity",e),selector:{entity:{}}},{name:"when",label:a("ed_att_when",e),selector:{select:{mode:"dropdown",options:en.map(t=>({value:t,label:a(`ed_att_when_${t}`,e)}))}}},...nn(n)?[{name:"value",label:a("ed_att_value",e),selector:"below"===n||"above"===n?{number:{mode:"box",step:"any"}}:{state:{entity_id:o}}}]:[],..."custom"!==n?[{name:"for_minutes",label:a("ed_att_for",e),selector:{number:{min:1,max:1440,step:1,mode:"box"}}}]:[],{name:"level",label:a("ed_att_level",e),selector:{select:{mode:"dropdown",options:[{value:"urgent",label:a("ed_att_level_urgent",e)},{value:"warning",label:a("ed_att_level_warning",e)},{value:"info",label:a("ed_att_level_info",e)}]}}},{name:"name",label:a("ed_att_name",e),selector:{text:{}}},{name:"secondary",label:a("ed_att_secondary",e),selector:{template:{}}},{name:"icon",selector:{icon:{}}},{name:"action_label",label:a("ed_att_action_label",e),selector:{text:{}}},{name:"action",label:a("ed_att_action",e),selector:{ui_action:{default_action:"none"}}},{name:"action2_label",label:a("ed_att_action2_label",e),selector:{text:{}}},{name:"action2",label:a("ed_att_action2",e),selector:{ui_action:{default_action:"none"}}},{name:"later",label:a("ed_att_later",e),selector:{boolean:{}}},...l?[{name:"later_hours",label:a("ed_att_later_hours_item",e),selector:{number:{min:1,max:168,step:1,mode:"box"}}}]:[]]])(n,sn(e),"rule"===sn(e)?an(e).when:"","rule"===sn(e)?e?.entity:"",!!e?.later,!1!==e?.all,o(e))}
      .itemLabel=${e=>"battery"===sn(e)?a("ed_att_kind_battery",n):"vacuum"===sn(e)?n?.states?.[e.entity]?.attributes?.friendly_name||a("ed_att_kind_vacuum",n):e?.name||n?.states?.[e?.entity]?.attributes?.friendly_name||a("ed_att_kind_rule",n)}
      .toForm=${e=>((e,t)=>({level:"warning",..."vacuum"===sn(e)?{use_vacuum_card:t,...t?{}:{brand:"roborock"}}:{},..."battery"===sn(e)?{all:!0,below:20}:{},...e,type:sn(e),..."rule"===sn(e)?an(e):{}}))(e,o(e))}
      .fromForm=${(e,t)=>cn(e,t,o(e))}
      .newItem=${()=>({level:"warning"})}
      .itemExtra=${(e,o)=>"rule"!==sn(e)||"custom"!==an(e).when?t``:t`<materia-conditions-field
              .hass=${n}
              .value=${e.conditions}
              .label=${a("ed_att_conditions",n)}
              .helper=${a("ed_att_conditions_help",n)}
              @value-changed=${t=>{t.stopPropagation();const n={...e};t.detail.value?n.conditions=t.detail.value:delete n.conditions,o(n)}}
            ></materia-conditions-field>`}
      @item-expanded=${e=>this._previewItem(e.detail.index)}
      addLabel=${a("ed_att_add",n)}
      @value-changed=${e=>{e.stopPropagation(),this._setField("items",e.detail.value?.length?e.detail.value:[])}}
    ></materia-item-list-editor>`}});const mn=["text","entity","name","icon","attribute","unit","tap_action"],hn=(e,t)=>{const n={...e,...t};for(const e of mn)""!==n[e]&&null!=n[e]||delete n[e];return n},pn={};customElements.define("materia-list-editor",class extends xt{_formData(){return{variant:"surface",...this._config}}_sectionsSignature(){return this._config?.variant||"surface"}get _sections(){const e="tonal"===this._config?.variant;return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"title",label:"e_title",template:!0,selector:{text:{}}},{name:"icon",label:"e_header_icon",template:!0,selector:{icon:{}}},{name:"entities",label:"e_entiti_rows",helper:a("ed_list_entities_helper",this.hass),selector:{entity:{multiple:!0}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"variant",label:"e_surface",helper:"e_tonal_fills_card",selector:{select:{mode:"dropdown",options:[{value:"surface",label:"e_card_surfac"},{value:"tonal",label:"e_tonal_contai"}]}}},...e?[{name:"color",label:"e_contai_defaul_primar",helper:"e_pick_contai_role",color:!0,selector:{text:{}}},{name:"color_on",label:"e_text_on_contai",color:!0,selector:{text:{}}}]:[]]}]}_renderExtra(){const e=this.hass;return t`<materia-item-list-editor
      .hass=${e}
      .items=${Array.isArray(this._config.rows)?this._config.rows:[]}
      .schema=${n=e,pn[n?.locale?.language??""]??=[{name:"text",label:a("ed_row_text",n),selector:{text:{}}},{name:"entity",label:a("ed_row_entity",n),selector:{entity:{}}},{name:"name",label:a("ed_row_name",n),selector:{text:{}}},{name:"icon",selector:{icon:{}}},{name:"attribute",label:a("ed_row_attribute",n),selector:{text:{}}},{name:"unit",label:a("ed_row_unit",n),selector:{text:{}}},{name:"tap_action",label:a("ed_alert_action",n),selector:{ui_action:{}}}]}
      .itemLabel=${e=>e?.text||e?.name||e?.entity}
      .fromForm=${hn}
      .newItem=${()=>({text:""})}
      addLabel=${a("ed_list_rows",e)}
      @value-changed=${e=>{e.stopPropagation(),this._setField("rows",e.detail.value?.length?e.detail.value:void 0)}}
    ></materia-item-list-editor>`;var n}});customElements.define("materia-switch-editor",class extends xt{_formData(){return{...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{}}},{name:"name",label:"e_name",selector:{text:{}}},{name:"icon",selector:{icon:{}},context:{icon_entity:"entity"}},{name:"secondary",label:"e_second_text_templa",template:!0,selector:{text:{}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"color",label:"e_row_color_escala",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_text_icon_color",color:!0,template:!0,selector:{text:{}}},{name:"switch_color",label:"e_switch_track_color",color:!0,template:!0,selector:{text:{}}},{name:"switch_color_on",label:"e_switch_thumb_color",color:!0,template:!0,selector:{text:{}}},{name:"flat",label:"e_no_background",selector:{boolean:{}}}]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{default_action:"toggle"}}}]},{title:"e_disabled",icon:"mdi:cancel",expanded:!1,fields:[yt]}]}});const un={number:{min:0,max:100,step:1,mode:"box",unit_of_measurement:"%"}},bn={number:{step:"any",mode:"box"}},gn=e=>ht(`var(--md-sys-cust-color-${e})`).value,fn=[{below:30,color:gn("weather-rain")},{below:60,color:gn("scale-yellow")},{below:85,color:gn("weather-sun")},{color:gn("scale-orange")}],vn=i`
  .ramp-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
  }
  .ramp-row {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    margin-bottom: 8px;
  }
  .ramp-row materia-color-picker {
    flex: 1;
    min-width: 0;
  }
  .ramp-row ha-selector {
    width: 112px;
  }
`;function yn(e,{ramp:n,commit:o,byValue:l=!1,title:i,extra:r=s}){const _=Array.isArray(n)?n:[],c=e=>o(T(e)),d=(e,t)=>c(_.map((n,a)=>{if(a!==e)return n;const o={...n,...t};return null!=o.below&&""!==o.below||delete o.below,o}));return t`
    <div class="ramp-title">
      <span>${a(i,e.hass)}</span>
      <ha-icon-button
        .label=${a("e_ramp_add",e.hass)}
        @click=${()=>c(_.length?[{below:10,color:_[0].color},..._]:fn)}
      >
        <ha-icon icon="mdi:plus"></ha-icon>
      </ha-icon-button>
    </div>
    ${_.length?r:s}
    ${_.map((n,o)=>t`
        <div class="ramp-row">
          <materia-color-picker
            .hass=${e.hass}
            .value=${n.color||""}
            @value-changed=${e=>{e.stopPropagation(),d(o,{color:e.detail.value})}}
          ></materia-color-picker>
          <ha-selector
            .hass=${e.hass}
            .selector=${l?bn:un}
            .label=${a("e_ramp_to",e.hass)}
            .value=${n.below}
            .required=${!1}
            @value-changed=${e=>{e.stopPropagation(),d(o,{below:e.detail.value})}}
          ></ha-selector>
          <ha-icon-button .label=${a("e_ramp_remove",e.hass)} @click=${()=>c(_.filter((e,t)=>t!==o))}>
            <ha-icon icon="mdi:delete"></ha-icon>
          </ha-icon-button>
        </div>
      `)}
  `}const wn=[{name:"value",label:"e_marker_value",required:!0,selector:{text:{}}},{name:"label",label:"e_label",selector:{template:{}}}],xn=[{value:"percent",label:"e_percen_fillin_cookie"},{value:"battery",label:"e_batter_vertic_bar"},{value:"temperature",label:"e_temper_thermo"},{value:"power",label:"e_power_load_bars"},{value:"energy",label:"e_energy"},{value:"binary",label:"e_on_off_spinni"},{value:"plain",label:"e_plain_value"},{value:"vacuum",label:"e_robot_vacuum_state"},{value:"fill",label:"e_gauge_tile_floods"},{value:"bar",label:"e_gauge_value_over"},{value:"ladder",label:"e_gauge_ladder_bars"},{value:"ring",label:"e_gauge_ring_beside"},{value:"scale",label:"e_gauge_positi_on"},{value:"zones",label:"e_gauge_zones"},{value:"forecast",label:"e_forecast_hours"},{value:"spark",label:"e_histor_area_sparkl"},{value:"sparkline",label:"e_histor_bare_line"},{value:"weekbars",label:"e_histor_bar_per"},{value:"events",label:"e_histor_event_ticks"},{value:"detail",label:"e_summar_value_histor"},{value:"progress_summary",label:"e_summar_progre_ring"}],kn=["spark","sparkline","weekbars","events"],$n=["weekbars","events"],Sn=["fill","bar","ladder","ring","scale","progress_summary"],zn=["percent","battery","binary","vacuum"];class En extends xt{static properties={_expanded:{state:!0}};static styles=[xt.styles,vn,i`
      .options-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 16px;
        font-weight: 600;
        font-size: 14px;
      }
      .option-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .option-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .option-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .option-body {
        padding: 8px 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .option-body ha-form {
        display: block;
        width: 100%;
      }
    `];get _followsVacuum(){return"vacuum"===this._config?.variant&&m(this._config,this.hass,this)}_formData(){const e=this._config?.variant;return{variant:"percent",show_icon:!0,..."percent"===e?{surface:"auto",critical_dry:10,dry_below:20,soggy_above:60,dry_label:a("gt_needs_water_now",this.hass),soon_label:a("gt_water_soon",this.hass),optimal_label:a("gt_optimal",this.hass),wet_label:a("gt_overwatered",this.hass)}:"power"===e?{max:3e3,bars:5}:"ladder"===e?{bars:5}:"spark"===e||"sparkline"===e?{hours:24,points:48,history_refresh:5,show_delta:"spark"===e,show_value:!0}:"weekbars"===e||"events"===e?{days:3,aggregate:"delta",history_refresh:5}:"zones"===e?{show_value:!0}:"forecast"===e?{show_x_axis:!0}:"detail"===e?{days:7,aggregate:"delta",history_refresh:5}:"vacuum"===e?{...ye(this._config),use_vacuum_card:this._followsVacuum}:{},...this._config}}_setField(e,t){super._setField(e,we(e,t))}_sectionsSignature(){return`${this._config?.variant||""}|${this._followsVacuum}`}get _sections(){const e=this._config?.variant,t={title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{}}},{name:"variant",label:"e_category",required:!0,selector:{select:{mode:"dropdown",options:xn}}},{name:"name",label:"e_title",selector:{text:{}}},{name:"icon",label:"e_icon_overri_entity",selector:{icon:{}}},{name:"label",label:"e_subtitle",selector:{text:{}}},...zn.includes(e)?[]:[{name:"unit",label:"f_unit",helper:"e_unit_help",selector:{text:{}}}],{name:"active_state",label:"e_active_state_binary",helper:"e_option_state_value",template:!0,selector:{text:{}}},..."binary"===e?[{name:"active_states",label:"e_active_states",selector:{select:{multiple:!0,custom_value:!0,options:["on","open","home"]}}}]:[]]},n={title:"e_options",icon:"mdi:tune",fields:[]};"temperature"===e&&n.fields.push({name:"min",label:"e_scale_min_defaul",selector:{number:{mode:"box"}}},{name:"max",label:"e_scale_max_defaul",selector:{number:{mode:"box"}}}),"power"===e&&n.fields.push({name:"max",label:"e_full_load_watts",selector:{number:{mode:"box"}}},{name:"bars",label:"e_number_bars_defaul",selector:{number:{min:2,max:40,mode:"box"}}}),Sn.includes(e)&&n.fields.push({name:"min",label:"e_scale_min_defaul2",selector:{number:{mode:"box",step:"any"}}},{name:"max",label:"e_scale_max_defaul2",helper:"e_withou_max_gauge",selector:{number:{mode:"box",step:"any"}}},{name:"caption",label:"e_captio_under_gauge",helper:"e_your_senten_in",template:!0,selector:{text:{}}},{name:"precision",label:"e_decima_places_defaul",selector:{number:{min:0,max:6,mode:"box"}}}),"ladder"===e&&n.fields.push({name:"bars",label:"e_number_bars_defaul",selector:{number:{min:2,max:40,mode:"box"}}}),"scale"===e&&n.fields.push({name:"good",label:"e_which_end_good",helper:"e_left_empty_ramp",selector:{select:{mode:"dropdown",options:[{value:"low",label:"e_low_values_are"},{value:"high",label:"e_high_values_are"}]}}},{name:"min_label",label:"e_label_at_low",helper:"e_your_words_placeh",template:!0,selector:{text:{}}},{name:"max_label",label:"e_label_at_high",helper:"e_same_placeh_empty",template:!0,selector:{text:{}}},{name:"show_delta",label:"e_show_change_pill",helper:"e_fetche_histor_only",selector:{boolean:{}}},{name:"markers",render:e=>Ot(this,"markers",e,{schema:wn,itemLabel:e=>(ut(e?.label)?null:e?.label)||(null!=e?.value?String(e.value):null),newItem:()=>({}),addLabel:"e_markers"})}),"zones"===e&&n.fields.push({name:"min",label:"e_scale_min_defaul2",selector:{number:{mode:"box",step:"any"}}},{name:"max",label:"e_scale_max_defaul2",helper:"e_withou_max_gauge",selector:{number:{mode:"box",step:"any"}}},{name:"precision",label:"e_decima_places_defaul",selector:{number:{min:0,max:6,mode:"box"}}},{name:"show_value",label:"e_show_value",selector:{boolean:{}}}),"forecast"===e&&n.fields.push({name:"forecast_attribute",label:"e_forecast_attribute",helper:"e_forecast_attribute_hint",selector:{attribute:{entity_id:this._config?.entity}}},{name:"forecast_key",label:"e_forecast_key",helper:"e_forecast_key_hint",selector:{text:{}}},{name:"actual_entity",label:"e_actual_entity",helper:"e_actual_entity_hint",selector:{entity:{domain:"sensor"}}},{name:"show_x_axis",label:"e_show_x_axis",selector:{boolean:{}}},{name:"show_y_axis",label:"e_show_y_axis",selector:{boolean:{}}},{name:"auto_unit",label:"e_auto_unit",helper:"e_auto_unit_hint",selector:{boolean:{}}},{name:"precision",label:"e_decima_places_defaul",selector:{number:{min:0,max:6,mode:"box"}}},...[1,2,3].flatMap(e=>[{name:`metric_${e}_entity`,label:`e_suppor_metric_${e}`,selector:{entity:{}}},{name:`metric_${e}_label`,label:`e_metric_${e}_label`,template:!0,selector:{text:{}}}])),"plain"===e&&n.fields.push({name:"battery_entity",label:"e_paired_batter_sensor",selector:{entity:{domain:"sensor"}}}),"energy"===e&&n.fields.push({name:"auto_unit",label:"e_auto_unit",helper:"e_auto_unit_hint",selector:{boolean:{}}}),"detail"===e&&n.fields.push({name:"auto_unit",label:"e_auto_unit",helper:"e_auto_unit_hint",selector:{boolean:{}}},{name:"days",label:"e_histor_bars_days",selector:{number:{min:1,max:90,mode:"box"}}},{name:"aggregate",label:"e_what_each_histor",selector:{select:{mode:"dropdown",options:[{value:"delta",label:"e_change_across_day"},{value:"mean",label:"e_average"},{value:"min",label:"e_minimum"},{value:"max",label:"e_maximum"},{value:"sum",label:"e_sum_sample"},{value:"count",label:"e_number_sample"}]}}},{name:"metric_1_entity",label:"e_suppor_metric_1",selector:{entity:{}}},{name:"metric_1_label",label:"e_metric_1_label",template:!0,selector:{text:{}}},{name:"metric_1_value",label:"e_metric_1_displa",helper:"e_option_jinja_text",template:!0,selector:{text:{}}},{name:"metric_1_tap_action",label:"e_metric_1_tap",selector:{ui_action:{default_action:"more-info"}}},{name:"metric_2_entity",label:"e_suppor_metric_2",selector:{entity:{}}},{name:"metric_2_label",label:"e_metric_2_label",template:!0,selector:{text:{}}},{name:"metric_2_value",label:"e_metric_2_displa",template:!0,selector:{text:{}}},{name:"metric_2_tap_action",label:"e_metric_2_tap",selector:{ui_action:{default_action:"more-info"}}},{name:"metric_3_entity",label:"e_suppor_metric_3",selector:{entity:{}}},{name:"metric_3_label",label:"e_metric_3_label",template:!0,selector:{text:{}}},{name:"metric_3_value",label:"e_metric_3_displa",template:!0,selector:{text:{}}},{name:"metric_3_tap_action",label:"e_metric_3_tap",selector:{ui_action:{default_action:"more-info"}}},{name:"history_refresh",label:"e_refres_histor_every",selector:{number:{min:1,max:180,mode:"box"}}}),"progress_summary"===e&&n.fields.push({name:"headline",label:"e_headline",helper:"e_opt_jinja_headline",template:!0,selector:{text:{}}},{name:"footer",label:"e_footer",helper:"e_opt_jinja_footer",template:!0,selector:{text:{}}},{name:"footer_icon",label:"e_footer_icon",selector:{icon:{}}}),"vacuum"===e&&n.fields.push(ie,...this._followsVacuum?[]:[le]),"percent"===e&&n.fields.push({name:"surface",label:"e_fill_surface",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"e_surface_auto"},{value:"wave",label:"e_surface_wave"},{value:"still",label:"e_surface_still"}]}}},{name:"critical_dry",label:"e_critic_dry_defaul",selector:{number:{min:0,max:100,mode:"box"}}},{name:"dry_below",label:"e_water_soon_defaul",selector:{number:{min:0,max:100,mode:"box"}}},{name:"soggy_above",label:"e_overwa_defaul_60",selector:{number:{min:0,max:100,mode:"box"}}},{name:"dry_label",label:"e_needs_water_now",selector:{text:{}}},{name:"soon_label",label:"e_water_soon_label",selector:{text:{}}},{name:"optimal_label",label:"e_optima_label",selector:{text:{}}},{name:"wet_label",label:"e_overwa_label",selector:{text:{}}}),kn.includes(e)&&($n.includes(e)?n.fields.push({name:"days",label:"e_days_histor_defaul",helper:"e_kept_short_on",selector:{number:{min:1,max:90,mode:"box"}}},{name:"aggregate",label:"e_what_each_bar",helper:"e_change_how_much",selector:{select:{mode:"dropdown",options:[{value:"delta",label:"e_change_across_day"},{value:"mean",label:"e_average"},{value:"min",label:"e_minimum"},{value:"max",label:"e_maximum"},{value:"sum",label:"e_sum_sample"},{value:"count",label:"e_number_sample"}]}}},{name:"summary_period",label:"e_separa_captio_period",helper:"e_keeps_visibl_bars",selector:{select:{mode:"dropdown",options:[{value:"current_month",label:"e_curren_calend_month"}]}}}):n.fields.push({name:"hours",label:"e_hours_histor_defaul",helper:"e_window_longer_than",selector:{number:{min:1,max:2160,mode:"box"}}},{name:"points",label:"e_points_plotte_defaul",selector:{number:{min:2,max:400,mode:"box"}}},..."spark"===e?[{name:"show_delta",label:"e_show_change_pill",selector:{boolean:{}}},{name:"delta_label",label:"e_change_pill_text",helper:"e_placeh_delta_delta",template:!0,selector:{text:{}}}]:[]),n.fields.push({name:"caption",label:"e_caption",helper:"e_your_words_placeh2",template:!0,selector:{text:{}}},{name:"history_refresh",label:"e_refres_every_n",helper:"e_histor_polled_on",selector:{number:{min:1,max:180,mode:"box"}}}));const a={title:"e_appearance",icon:"mdi:palette-outline",fields:[..."scale"===e?[{name:"ramp",render:e=>yn(this,{ramp:e,commit:e=>this._setField("ramp",e.length?e:void 0),title:"e_scale_colors"})}]:[],{name:"accent",label:"e_accent_color_fill",color:!0,template:!0,selector:{text:{}}},{name:"color",label:"e_tile_color",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_text_color",color:!0,template:!0,selector:{text:{}}},{name:"show_icon",label:"e_show_icon_beside",selector:{boolean:{}}}]},o={title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{default_action:"more-info"}}}]};return"vacuum"!==e||this._followsVacuum?n.fields.length?[t,n,a,o]:[t,a,o]:[t,n,be({status:!0}),ge({status:!0}),a,o]}get _zoneSchema(){return[{name:"label",label:"e_label",template:!0,selector:{text:{}}},{name:"to",label:"e_zone_to",helper:"e_zone_to_hint",selector:{number:{mode:"box",step:"any"}}},{name:"entity",label:"e_zone_entity",selector:{entity:{domain:["number","input_number","sensor"]}}},{name:"closed",label:"e_zone_closed",selector:{boolean:{}}}]}_zones(){return Array.isArray(this._config?.zones)?this._config.zones:[]}_commitZones(e){const t={...this._config};e.length?t.zones=e:delete t.zones,this._commit(t)}_updateZone(e,t){const n={...this._zones()[e],...t};for(const e of["label","to","entity","color"])null!=n[e]&&""!==n[e]||delete n[e];n.closed||delete n.closed,this._commitZones(this._zones().map((t,a)=>a===e?n:t))}_moveZone(e,t){const n=[...this._zones()],[a]=n.splice(e,1);n.splice(t,0,a),this._expanded=null,this._commitZones(n)}_zoneTitle(e,t){return e.label&&!String(e.label).includes("{{")?e.label:this.hass?.states[e.entity]?.attributes?.friendly_name||a("e_zone_n",this.hass,{n:t+1})}_renderExtra(){if("zones"!==this._config?.variant)return"";const e=this._zones();return t`
      <div class="options-header">
        <span>${a("e_zones",this.hass)}</span>
        <ha-icon-button
          .label=${a("e_zone_add",this.hass)}
          @click=${()=>{this._expanded=e.length,this._commitZones([...e,{}])}}
        >
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>
      ${oe((e,t)=>this._moveZone(e,t),e.map((n,o)=>t`
            <div class="option-card">
              <div class="option-header">
                <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
                <span>${this._zoneTitle(n,o)}</span>
                <ha-icon-button @click=${()=>this._expanded=this._expanded===o?null:o}>
                  <ha-icon icon=${this._expanded===o?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
                </ha-icon-button>
                <ha-icon-button
                  @click=${()=>{this._expanded=null,this._commitZones(e.filter((e,t)=>t!==o))}}
                >
                  <ha-icon icon="mdi:delete"></ha-icon>
                </ha-icon-button>
              </div>
              ${this._expanded===o?t`<div class="option-body">
                    <ha-form
                      .hass=${this.hass}
                      .data=${n}
                      .schema=${d(this._zoneSchema,this.hass)}
                      .computeLabel=${ne}
                      .computeHelper=${ae}
                      @value-changed=${e=>{e.stopPropagation(),this._updateZone(o,e.detail.value)}}
                    ></ha-form>
                    <materia-color-picker
                      .hass=${this.hass}
                      .label=${a("e_color",this.hass)}
                      .value=${n.color||""}
                      @value-changed=${e=>{e.stopPropagation(),this._updateZone(o,{color:e.detail.value})}}
                    ></materia-color-picker>
                  </div>`:""}
            </div>
          `))}
    `}}customElements.define("materia-glance-tile-editor",En);customElements.define("materia-hero-editor",class extends xt{_formData(){return{burst:!0,variant:"hero",alert_tints_hero:!0,...this._config}}_sectionsSignature(){return`${this._config?.variant||""}|${this._config?.entity?.split(".")[0]||""}`}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{}}},{name:"name",label:"e_eyebro_text",selector:{text:{}}},{name:"icon",label:"e_eyebro_icon",selector:{icon:{}},context:{icon_entity:"entity"}},{name:"title",label:"e_big_title_defaul",template:!0,selector:{text:{}}},{name:"value",label:"e_headli_number_defaul",template:!0,selector:{text:{}}},{name:"unit",label:"e_unit_after_number",template:!0,selector:{text:{}}},{name:"caption",label:"e_captio_beside_number",template:!0,selector:{text:{}}},{name:"secondary",label:"e_sub_line",template:!0,selector:{text:{}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"variant",label:"e_emphasis",helper:"e_hero_owns_panel",selector:{select:{mode:"dropdown",options:[{value:"hero",label:"e_hero_filled_owns"},{value:"sidekick",label:"e_sideki_quiet_peer"}]}}},{name:"active_state",label:"e_state_s_count",selector:{text:{}}},...this._config?.entity?.startsWith("lock.")?[{name:"locked_state",label:"e_hero_locked_state",selector:{text:{}}}]:[],..."sidekick"===this._config?.variant?[]:[{name:"burst",label:"e_show_turnin_burst",selector:{boolean:{}}}],{name:"active_color",label:"e_backgr_while_active",color:!0,template:!0,selector:{text:{}}},{name:"active_color_on",label:"e_text_while_active",color:!0,template:!0,selector:{text:{}}},{name:"color",label:"e_backgr_at_rest",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_text_at_rest",color:!0,template:!0,selector:{text:{}}}]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{default_action:"more-info"}}}]},{title:a("ed_alerts_title",this.hass),icon:"mdi:alert-circle-outline",expanded:!1,fields:[{name:"alerts",render:e=>Vt(this,e??this._config?.alert)},{name:"alert_tints_hero",label:a("ed_alert_tints",this.hass),selector:{boolean:{}}}]}]}_renderExtra(){const e=Array.isArray(this._config?.cards)?this._config.cards:[];return t`<materia-card-list-editor
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      .cards=${e}
      .addButton=${e.length>0}
      .label=${"e_inside_hero"}
      .hint=${"e_inside_hero_hint"}
      @value-changed=${e=>{e.stopPropagation();const t={...this._config};e.detail.value?.length?t.cards=e.detail.value:delete t.cards,this._commit(t)}}
    ></materia-card-list-editor>`}});customElements.define("materia-vacuum-hero-editor",class extends xt{_formData(){return{...ye(this._config),burst:!0,alert_tints_hero:!0,variant:"hero",...this._config}}_setField(e,t){super._setField(e,we(e,t))}_sectionsSignature(){return`${this._config?.brand||""}|${this._config?.variant||""}`}get _sections(){return[{title:"e_setup",icon:"mdi:tune",fields:[{name:"entity",required:!0,selector:{entity:{domain:"vacuum"}}},le,{name:"name",label:"e_name",selector:{text:{}}},{name:"icon",selector:{icon:{}}}]},be(),ge(),{title:"e_behaviour",icon:"mdi:cog-outline",fields:[...fe,{name:"docked_label",label:"e_label_at_full",selector:{text:{}}},{name:"drying_label",label:"e_drying_sub_line",selector:{text:{}}},{name:"alert_tints_hero",label:"e_error_colour_whole",selector:{boolean:{}}},{name:"alerts",render:e=>Vt(this,e,!0)},..."sidekick"===this._config?.variant?[]:[{name:"burst",label:"e_show_decora_shape",selector:{boolean:{}}}]]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"variant",label:"e_emphasis",helper:"e_hero_owns_panel2",selector:{select:{mode:"dropdown",options:[{value:"hero",label:"e_hero_filled_owns"},{value:"sidekick",label:"e_sideki_quiet_peer"}]}}},{name:"working_color",label:"e_backgr_while_workin",color:!0,selector:{text:{}}},{name:"working_color_on",label:"e_text_while_workin",color:!0,selector:{text:{}}},{name:"color",label:"e_backgr_at_rest",color:!0,selector:{text:{}}},{name:"color_on",label:"e_text_at_rest",color:!0,selector:{text:{}}}]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{default_action:"more-info"}}}]}]}});const An=[{name:"label",label:"e_label",selector:{text:{}}},{name:"value",label:"e_value",selector:{text:{}}},{name:"icon",label:"e_icon",selector:{icon:{}}},{name:"tap_action",selector:{ui_action:{default_action:"none"}}}];customElements.define("materia-chips-editor",class extends xt{_formData(){return{show_check:!0,...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",label:"e_entity_holdin_select2",selector:{entity:{}}},{name:"attribute",label:"e_attrib_instea_state",selector:{text:{}}},{name:"multi_select",label:"e_multi_select_state",selector:{boolean:{}}}]},{title:"e_chips",icon:"mdi:format-list-bulleted",fields:[{name:"chips",render:e=>Ot(this,"chips",e,{schema:An,itemLabel:e=>String(e?.label??e?.value??e??""),toForm:e=>"string"==typeof e?{label:e,value:e}:e,fromForm:(e,t)=>({..."string"==typeof e?{}:e,...t}),min:1,addLabel:"e_chips"})}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"show_check",label:"e_show_check_on",selector:{boolean:{}}},{name:"color",label:"e_select_chip_color",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_select_chip_text",color:!0,template:!0,selector:{text:{}}}]},{title:"e_disabled",icon:"mdi:cancel",expanded:!1,fields:[yt]}]}});customElements.define("materia-bar-select-editor",class extends xt{_formData(){return{...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{}}},{name:"label",label:"e_label",selector:{text:{}}},{name:"attribute",label:"e_attrib_fan_speed",selector:{text:{}}},{name:"options",label:"e_options_from_entity",selector:{text:{multiple:!0}}},{name:"off_option",label:"e_option_shown_as",selector:{text:{}}},{name:"off_icon",label:"e_icon_for_button",selector:{icon:{}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"accent",label:"e_lit_bar_color",color:!0,template:!0,selector:{text:{}}},{name:"accent_on",label:"e_glyph_color_on",color:!0,template:!0,selector:{text:{}}}]},{title:"e_advanced",icon:"mdi:tune",fields:[{name:"service",label:"e_overri_servic_domain",selector:{text:{}}},{name:"service_key",label:"e_overri_servic_data",selector:{text:{}}}]},{title:"e_disabled",icon:"mdi:cancel",expanded:!1,fields:[yt]}]}});class jn extends xt{static properties={_expanded:{state:!0}};static styles=[xt.styles,i`
      .options-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 16px;
        font-weight: 600;
        font-size: 14px;
      }
      .option-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .option-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .option-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .option-body {
        padding: 8px 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .option-body materia-form {
        display: block;
        width: 100%;
      }
    `];setConfig(e){super.setConfig(e),this._expanded??=null}_formData(){return{...this._config}}get _sections(){const e=!!this._config?.sort_by_history,t=(this._config?.items||[]).some(e=>e.entity);return[{title:"e_content",icon:"mdi:card-text-outline",fields:[...t?[]:[{name:"entity",label:"e_entity_holdin_select",helper:"e_only_needed_when",selector:{entity:{}}},{name:"attribute",label:"e_attrib_instea_state",selector:{text:{}}},{name:"multi_select",label:"e_multi_select_state",selector:{boolean:{}}}],{name:"carousel",label:"e_carous_horizo_scroll",selector:{boolean:{}}}]},{title:"e_auto_sort",icon:"mdi:sort-variant",fields:[{name:"sort_by_history",label:"e_sort_by_pick",helper:"e_reads_tracke_entity",selector:{boolean:{}}},...e?[{name:"sort_history_days",label:"e_histor_window_in",default:30,selector:{number:{min:1,max:365,mode:"box"}}}]:[]]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"color",label:"e_select_tile_color",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_select_tile_text",color:!0,template:!0,selector:{text:{}}}]},{title:"e_disabled",icon:"mdi:cancel",expanded:!1,fields:[yt]}]}get _itemSchema(){return[{name:"label",template:!0,selector:{text:{}}},{name:"icon",template:!0,selector:{icon:{}}},{name:"secondary",label:"e_second_line_option",selector:{text:{}}},{name:"entity",label:"e_entity_option_tile",helper:"e_room_s_own",selector:{entity:{}}},{name:"value",label:"e_value_when_there",selector:{text:{}}},{name:"match",label:"e_carousel_match",helper:"e_carousel_match_help",selector:{text:{}}},{name:"tap_action",label:"e_action_overri_defaul",selector:{ui_action:{default_action:"none"}}}]}_renderExtra(){const e=this._config?.items||[];return t`
      <div class="options-header">
        <span>${a("e_items",this.hass)}</span>
        <ha-icon-button @click=${this._addItem}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>

      ${oe((e,t)=>this._moveItem(e,t),e.map((n,o)=>t`
            <div class="option-card">
              <div class="option-header">
                <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
                <span>${n.label||n.value||a("e_item_n",this.hass,{n:o+1})}</span>
                <ha-icon-button @click=${()=>this._toggleExpand(o)}>
                  <ha-icon icon=${this._expanded===o?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
                </ha-icon-button>
                <ha-icon-button .disabled=${e.length<2} @click=${()=>this._removeItem(o)}>
                  <ha-icon icon="mdi:delete"></ha-icon>
                </ha-icon-button>
              </div>
              ${this._expanded===o?t`
                    <div class="option-body">
                      <materia-form
                        .hass=${this.hass}
                        .data=${n}
                        .schema=${d(this._itemSchema,this.hass)}
                        .computeLabel=${ne}
                        .computeHelper=${ae}
                        @value-changed=${e=>this._updateItem(o,e.detail.value)}
                      ></materia-form>
                    </div>
                  `:""}
            </div>
          `))}
    `}_addItem(){const e=[...this._config.items||[],{label:"",icon:""}];this._expanded=e.length-1,this._commit({...this._config,items:e})}_removeItem(e){const t=[...this._config.items||[]];t.length<2||(t.splice(e,1),this._expanded===e&&(this._expanded=null),this._commit({...this._config,items:t}))}_moveItem(e,t){const n=[...this._config.items||[]],[a]=n.splice(e,1);n.splice(t,0,a),this._expanded===e&&(this._expanded=t),this._commit({...this._config,items:n})}_updateItem(e,t){const n=[...this._config.items||[]];n[e]={...n[e],...t},this._commit({...this._config,items:n})}_toggleExpand(e){this._expanded=this._expanded===e?null:e}}customElements.define("materia-carousel-editor",jn);const Tn="border:none;background:transparent;color:inherit;cursor:pointer;padding:4px;display:grid;place-items:center;border-radius:50%;--mdc-icon-size:18px;",Cn="border:1.5px solid var(--md-sys-color-outline-variant, rgba(0,0,0,.2));background:transparent;color:inherit;font-family:inherit;font-size:13px;font-weight:600;padding:8px 16px;border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;";customElements.define("materia-climate-panel-editor",class extends xt{static properties={_secIdx:{state:!0}};_formData(){const e=Object.fromEntries(["temperature_entity","humidity_entity"].filter(e=>null!=this._config?.[e]).map(e=>[e,h(this._config[e])]));return{steppers:"side",dial_size:"default",section_mode:"fold",wave:"auto",show_modes:!0,show_current:!0,mode_size:"m",hold_default:"next",hold_choices:!0,...this._config,...e}}get _secs(){return this._config?.sections||[]}_setSecs(e){const t={...this._config};e.length?t.sections=e:delete t.sections,this._commit(t)}_patchSec(e,t){const n=[...this._secs],a={...n[e],...t};for(const e of Object.keys(t))void 0!==t[e]&&""!==t[e]&&null!==t[e]||delete a[e];n[e]=a,this._setSecs(n)}_moveSec(e,t){const n=[...this._secs],a=e+t;a<0||a>=n.length||([n[e],n[a]]=[n[a],n[e]],this._setSecs(n))}_addSec(){const e=this._secs.length;this._setSecs([...this._secs,{title:a("e_new_sectio",this.hass),style:"section",cards:[]}]),this._secIdx=e}render(){return this.hass&&this._config?null!=this._secIdx?this._renderSectionView():super.render():t``}_back(e,n){return t`
      <div style="display:flex;align-items:center;gap:8px;margin:4px 0 14px;">
        <button style=${Tn} @click=${n}><ha-icon icon="mdi:arrow-left"></ha-icon></button>
        <span style="font-weight:600;font-size:15px;">${e}</span>
      </div>
    `}_sel(e,a,o,l){return t`
      <div style="margin-bottom:12px;" @value-changed=${e=>{e.stopPropagation(),l(e.detail.value)}}>
        <ha-selector .hass=${this.hass} .selector=${d(a,this.hass)} .value=${o} .label=${n(e,this.hass)}></ha-selector>
      </div>
    `}_secName(e){return e.title&&!ut(e.title)?e.title:""}_renderExtra(){return t`
      <ha-expansion-panel outlined .header=${a("e_sections",this.hass)} .secondary=${a("e_sections_sub",this.hass)} .expanded=${!0}>
        <ha-icon slot="leading-icon" icon="mdi:wallet-outline"></ha-icon>
        <div style="padding:12px;">
          ${this._secs.map((e,n)=>t`
            <div style=${"display:flex;align-items:center;gap:8px;padding:10px 14px;border-radius:999px;background:var(--md-sys-color-secondary-container, rgba(120,120,128,.14));color:var(--md-sys-color-on-secondary-container, inherit);margin-bottom:6px;cursor:pointer;"} @click=${()=>{this._secIdx=n}}>
              <span style="opacity:.6;font-weight:600;">${n+1}</span>
              <span style="flex:1;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                ${this._secName(e)||a({menu:"e_menu",buttons:"e_cp_buttons"}[e.style]??"e_section",this.hass)}
              </span>
              <span style="opacity:.6;font-size:12px;">${"menu"===e.style||"buttons"===e.style?a("menu"===e.style?"e_menu":"e_cp_buttons",this.hass).toLowerCase():a("e_n_cards",this.hass,{n:(e.cards||[]).length})}</span>
              <button style=${Tn} title=${a("e_move_up",this.hass)} @click=${e=>{e.stopPropagation(),this._moveSec(n,-1)}}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
              <button style=${Tn} title=${a("e_move_down",this.hass)} @click=${e=>{e.stopPropagation(),this._moveSec(n,1)}}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
              <button style=${Tn} title=${a("e_edit",this.hass)} @click=${e=>{e.stopPropagation(),this._secIdx=n}}><ha-icon icon="mdi:pencil"></ha-icon></button>
              <button style=${Tn} title=${a("e_delete",this.hass)} @click=${e=>{e.stopPropagation(),this._setSecs(this._secs.filter((e,t)=>t!==n))}}><ha-icon icon="mdi:delete"></ha-icon></button>
            </div>
          `)}
          <button style=${Cn} @click=${()=>this._addSec()}>
            <ha-icon icon="mdi:plus" style="--mdc-icon-size:16px;"></ha-icon>${a("e_add_section",this.hass)}
          </button>
        </div>
      </ha-expansion-panel>
    `}_renderSectionView(){const e=this._secIdx,n=this._secs[e];if(!n)return this._secIdx=null,t``;const o=["menu","buttons"].includes(n.style)?n.style:"section",l=t=>`sec_${e}_${t}`;return t`
      ${this._back(this._secName(n)||a("e_section_n",this.hass,{n:e+1}),()=>{this._secIdx=null})}
      ${"menu"===o?t`${this._sel("e_title",{text:{}},n.title,t=>this._patchSec(e,{title:t}))}
          ${this._sel("e_icon",{icon:{}},n.icon,t=>this._patchSec(e,{icon:t}))}`:t`${this._renderField({name:l("title"),label:"e_title",selector:{text:{}},template:!0},{[l("title")]:n.title})}
          ${this._renderField({name:l("icon"),label:"e_icon",selector:{icon:{}},template:!0},{[l("icon")]:n.icon})}`}
      ${this._sel("e_style",{select:{mode:"dropdown",options:[{value:"section",label:"e_wallet_sectio_nested"},{value:"menu",label:"e_menu_tap_opens"},{value:"buttons",label:"e_cp_buttons_row"}]}},o,t=>this._patchSec(e,{style:t}))}
      ${"section"!==o?this._renderMenuFields(e,n):this._renderSectionCards(e,n)}
    `}_setField(e,t){const n=/^sec_(\d+)_(title|icon)$/.exec(e);n?this._patchSec(Number(n[1]),{[n[2]]:t}):super._setField(e,t)}_renderMenuFields(e,n){const o=n.options||[],l=(t,n)=>{const a=o.map((e,a)=>a===t?{...e,...n}:e);for(const e of Object.keys(n))""!==n[e]&&null!=n[e]||delete a[t][e];this._patchSec(e,{options:a})};return t`
      ${this._sel("e_cp_entity",{entity:{}},n.entity,t=>this._patchSec(e,{entity:t}))}
      ${"buttons"===n.style?t`${this._sel("e_cp_info",{template:{}},n.info,t=>this._patchSec(e,{info:t}))}
          ${this._sel("e_cp_compact",{boolean:{}},!0===n.compact,t=>this._patchSec(e,{compact:t||void 0}))}`:this._sel("e_cp_substate",{template:{}},n.substate,t=>this._patchSec(e,{substate:t}))}
      <div style="font-weight:600;font-size:13px;margin:6px 0 8px;">${a("e_manual_opts",this.hass)}</div>
      ${"buttons"===n.style?t`<div style="font-size:12px;opacity:.7;margin:-4px 0 8px;">${a("e_cp_buttons_max",this.hass,{n:C})}</div>`:s}
      ${o.map((n,i)=>t`
        <div style="display:flex;gap:6px;align-items:flex-start;margin-bottom:8px;">
          <div style="flex:1;" @value-changed=${e=>{e.stopPropagation(),l(i,{label:e.detail.value})}}>
            <ha-selector .hass=${this.hass} .selector=${{text:{}}} .value=${n.label} .label=${a("e_label",this.hass)}></ha-selector>
          </div>
          <div style="flex:1;" @value-changed=${e=>{e.stopPropagation(),l(i,{value:e.detail.value})}}>
            <ha-selector .hass=${this.hass} .selector=${{text:{}}} .value=${n.value} .label=${a("e_value",this.hass)}></ha-selector>
          </div>
          <div style="flex:1;" @value-changed=${e=>{e.stopPropagation(),l(i,{icon:e.detail.value})}}>
            <ha-selector .hass=${this.hass} .selector=${{icon:{}}} .value=${n.icon} .label=${a("e_icon",this.hass)}></ha-selector>
          </div>
          <button style="${Tn}margin-top:12px;" title=${a("e_remove_option",this.hass)}
            @click=${()=>this._patchSec(e,{options:o.filter((e,t)=>t!==i)})}>
            <ha-icon icon="mdi:delete"></ha-icon>
          </button>
        </div>
        ${this._sel("e_second_text_templa",{template:{}},n.secondary,e=>l(i,{secondary:e}))}
      `)}
      ${"buttons"===n.style&&o.length>=C?s:t`<button style=${Cn} @click=${()=>this._patchSec(e,{options:[...o,{label:"",value:""}]})}>
        <ha-icon icon="mdi:plus" style="--mdc-icon-size:16px;"></ha-icon>${a("e_add_option",this.hass)}
      </button>`}
    `}_renderActions(e,n){const o=n.actions||[],l=(t,n)=>{const a=o.map((e,a)=>a===t?{...e,...n}:e);for(const e of Object.keys(n))""!==n[e]&&null!=n[e]||delete a[t][e];this._patchSec(e,{actions:a})};return t`
      <div style="font-weight:600;font-size:13px;margin:6px 0 8px;">${a("e_bar_actions",this.hass)}</div>
      ${o.map((n,i)=>t`
        <div style="border:1px solid var(--md-sys-color-outline-variant, rgba(0,0,0,.15));border-radius:12px;padding:10px;margin-bottom:8px;">
          <div style="display:flex;gap:6px;align-items:flex-start;">
            <div style="flex:1;" @value-changed=${e=>{e.stopPropagation(),l(i,{label:e.detail.value})}}>
              <ha-selector .hass=${this.hass} .selector=${{text:{}}} .value=${n.label} .label=${a("e_label",this.hass)}></ha-selector>
            </div>
            <div style="flex:1;" @value-changed=${e=>{e.stopPropagation(),l(i,{icon:e.detail.value})}}>
              <ha-selector .hass=${this.hass} .selector=${{icon:{}}} .value=${n.icon} .label=${a("e_icon",this.hass)}></ha-selector>
            </div>
            <button style="${Tn}margin-top:12px;" title=${a("e_remove_action",this.hass)}
              @click=${()=>this._patchSec(e,{actions:o.filter((e,t)=>t!==i)})}>
              <ha-icon icon="mdi:delete"></ha-icon>
            </button>
          </div>
          <div style="margin-top:8px;" @value-changed=${e=>{e.stopPropagation(),l(i,{tap_action:e.detail.value})}}>
            <materia-action-field .hass=${this.hass} .value=${n.tap_action} .label=${a("sched_action",this.hass)}></materia-action-field>
          </div>
        </div>
      `)}
      <button style="${Cn}margin-bottom:12px;" @click=${()=>this._patchSec(e,{actions:[...o,{label:""}]})}>
        <ha-icon icon="mdi:plus" style="--mdc-icon-size:16px;"></ha-icon>${a("e_add_action",this.hass)}
      </button>
    `}_renderSectionCards(e,n){return t`
      ${this._sel("e_cp_info",{template:{}},n.info,t=>this._patchSec(e,{info:t}))}
      ${this._sel("e_cp_info_entity",{entity:{}},n.info_entity,t=>this._patchSec(e,{info_entity:t}))}
      ${"link"===this._config.section_mode?this._sel("ed_panel_heading",{text:{}},n.heading,t=>this._patchSec(e,{heading:t})):s}
      ${this._renderActions(e,n)}
      <materia-card-list-editor
        add-button
        .hass=${this.hass}
        .lovelace=${this.lovelace}
        .label=${a("e_cards",this.hass)}
        .types=${L}
        .cards=${n.cards}
        @value-changed=${t=>{t.stopPropagation(),this._patchSec(e,{cards:t.detail.value})}}
      ></materia-card-list-editor>
    `}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{domain:["climate","humidifier"]}}},{name:"section_mode",label:"ed_cp_section_mode",selector:{select:{mode:"dropdown",options:[{value:"fold",label:"ed_cp_mode_fold"},{value:"link",label:"ed_cp_mode_link"}]}}},{name:"reserve_height",label:"e_keep_height_talles",selector:{boolean:{}}},{name:"show_modes",label:"ed_climate_show_modes",selector:{boolean:{}}},{name:"mode_size",label:"e_cp_mode_size",selector:{select:{mode:"dropdown",options:[{value:"xs",label:"e_extra_small"},{value:"s",label:"e_small"},{value:"m",label:"e_medium"},{value:"l",label:"e_large"}]}}},{name:"hvac_modes",label:"ed_climate_hvac_modes",helper:"ed_climate_hvac_modes_help",selector:{select:{multiple:!0,mode:"list",options:[{value:"off",label:"ed_mode_off"},{value:"heat",label:"ed_mode_heat"},{value:"cool",label:"ed_mode_cool"},{value:"heat_cool",label:"ed_mode_heat_cool"},{value:"auto",label:"ed_mode_auto"}]}}}]},{title:"e_dial",icon:"mdi:thermostat",fields:[{name:"temperature_entity",label:"e_curren_temper_sensor",selector:{entity:{multiple:!0,filter:[{domain:"sensor",device_class:"temperature"}]}}},{name:"humidity_entity",label:"e_curren_humidi_sensor",selector:{entity:{multiple:!0,filter:[{domain:"sensor",device_class:"humidity"}]}}},{name:"show_current",label:"e_cp_show_current",selector:{boolean:{}}},{name:"step",label:"e_target_step",helper:"e_defaul_step_report",selector:{number:{min:.1,max:20,step:.1,mode:"box"}}},{name:"min_temp",label:"e_dial_min_defaul",selector:{number:{min:-30,max:40,step:.5,mode:"box"}}},{name:"max_temp",label:"e_dial_max_defaul",selector:{number:{min:0,max:60,step:.5,mode:"box"}}},{name:"min_humidity",label:"e_humidi_dial_min",selector:{number:{min:0,max:100,step:1,mode:"box",unit_of_measurement:"%"}}},{name:"max_humidity",label:"e_humidi_dial_max",selector:{number:{min:0,max:100,step:1,mode:"box",unit_of_measurement:"%"}}},{name:"dial_size",label:"ed_cp_dial_size",selector:{select:{mode:"dropdown",options:[{value:"default",label:"e_default"},{value:"large",label:"e_large"}]}}},{name:"steppers",label:"e_steppe_placem",selector:{select:{mode:"dropdown",options:[{value:"side",label:"e_vertic_beside_dial"},{value:"below",label:"e_below_dial"}]}}},{name:"wave",label:"e_wave_animat",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"e_auto_hvac_action"},{value:"always",label:"e_always_whenev_mode"},{value:"never",label:"e_never"}]}}}]},...this._config?.entity?.startsWith("humidifier.")?[{title:"ed_cp_tank",icon:"mdi:cup-water",fields:[{name:"tank_entity",label:"ed_cp_tank_level",selector:{entity:{domain:["sensor","number","input_number"]}}},{name:"tank_full_entity",label:"ed_cp_tank_full",helper:"ed_cp_tank_full_help",selector:{entity:{domain:["binary_sensor","input_boolean","switch"]}}},{name:"tank_emptied_action",label:"ed_cp_tank_emptied",helper:"ed_cp_tank_emptied_help",selector:{ui_action:{}}}]}]:[],...O(this._config?.entity)?[{title:"ed_cp_hold",icon:"mdi:hand-back-right-outline",fields:[{name:"hold_default",label:"ed_cp_hold_default",helper:"ed_cp_hold_default_help",selector:{select:{mode:"list",options:[{value:"next",label:"ed_cp_hold_next"},{value:"1",label:"ed_cp_hold_1"},{value:"2",label:"ed_cp_hold_2"},{value:"4",label:"ed_cp_hold_4"}]}}},{name:"hold_choices",label:"ed_cp_hold_choices",helper:"ed_cp_hold_choices_help",selector:{boolean:{}}}]}]:[]]}});
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ln=(e,t)=>{const n=e._$AN;if(void 0===n)return!1;for(const e of n)e._$AO?.(t,!1),Ln(e,t);return!0},On=e=>{let t,n;do{if(void 0===(t=e._$AM))break;n=t._$AN,n.delete(e),e=t}while(0===n?.size)},Fn=e=>{for(let t;t=e._$AM;e=t){let n=t._$AN;if(void 0===n)t._$AN=n=new Set;else if(n.has(e))break;n.add(e),Pn(t)}};function Bn(e){void 0!==this._$AN?(On(this),this._$AM=e,Fn(this)):this._$AM=e}function Dn(e,t=!1,n=0){const a=this._$AH,o=this._$AN;if(void 0!==o&&0!==o.size)if(t)if(Array.isArray(a))for(let e=n;e<a.length;e++)Ln(a[e],!1),On(a[e]);else null!=a&&(Ln(a,!1),On(a));else Ln(this,e)}const Pn=e=>{e.type==D.CHILD&&(e._$AP??=Dn,e._$AQ??=Bn)};class Mn extends F{constructor(){super(...arguments),this._$AN=void 0}_$AT(e,t,n){super._$AT(e,t,n),Fn(this),this.isConnected=e._$AU}_$AO(e,t=!0){e!==this.isConnected&&(this.isConnected=e,e?this.reconnected?.():this.disconnected?.()),t&&(Ln(this,e),On(this))}setValue(e){if(B(this._$Ct))this._$Ct._$AI(e,this);else{const t=[...this._$Ct._$AH];t[this._$Ci]=e,this._$Ct._$AI(t,this,0)}}disconnected(){}reconnected(){}}const In=new WeakMap,Wn=P(class extends Mn{render(e){return s}update(e,[t]){const n=t!==this.G;return n&&void 0!==this.G&&this.rt(void 0),(n||this.lt!==this.ct)&&(this.G=t,this.ht=e.options?.host,this.rt(this.ct=e.element)),s}rt(e){if(this.isConnected||(e=void 0),"function"==typeof this.G){const t=this.ht??globalThis;let n=In.get(t);void 0===n&&(n=new WeakMap,In.set(t,n)),void 0!==n.get(this.G)&&this.G.call(this.ht,void 0),n.set(this.G,e),void 0!==e&&this.G.call(this.ht,e)}else this.G.value=e}get lt(){return"function"==typeof this.G?In.get(this.ht??globalThis)?.get(this.G):this.G?.value}disconnected(){this.lt===this.ct&&this.rt(void 0)}reconnected(){this.rt(this.ct)}}),Hn=[{name:"state",required:!0,helper:"e_use_defaul_for",selector:{text:{}}},{name:"tap_action",label:"sched_action",selector:{ui_action:{}}}],Vn=e=>class extends e{static properties={_mapExpanded:{state:!0},_actionRows:{state:!0}};static mapStyles=i`
      .section-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 16px;
        font-weight: 600;
        font-size: 14px;
      }
      .mapping-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .mapping-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .mapping-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .mapping-body {
        padding: 8px 12px 12px;
      }
      .mapping-body materia-form {
        display: block;
        width: 100%;
      }
    `;setConfig(e){super.setConfig(e),this._actionRows??=Object.entries(e.tap_action_map||{}).map(([e,t])=>({state:e,tap_action:t}))}_renderActionMap(){return t`
        <div class="section-header">
          <span>${a("e_action_mappings",this.hass)}</span>
          <ha-icon-button .label=${a("e_mapping_add",this.hass)} @click=${this._addMapping}>
            <ha-icon icon="mdi:plus"></ha-icon>
          </ha-icon-button>
        </div>
        ${this._actionRows.map((e,n)=>t`
            <div class="mapping-card">
              <div class="mapping-header">
                <span>${e.state||a("e_mapping_n",this.hass,{n:n+1})}</span>
                <ha-icon-button @click=${()=>this._mapExpanded=this._mapExpanded===n?null:n}>
                  <ha-icon icon=${this._mapExpanded===n?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
                </ha-icon-button>
                <ha-icon-button @click=${()=>this._removeMapping(n)}>
                  <ha-icon icon="mdi:delete"></ha-icon>
                </ha-icon-button>
              </div>
              ${this._mapExpanded===n?t`<div class="mapping-body">
                    <materia-form
                      .hass=${this.hass}
                      .data=${e}
                      .schema=${d(Hn,this.hass)}
                      .computeLabel=${ne}
                      .computeHelper=${ae}
                      @value-changed=${e=>{e.stopPropagation(),this._writeMappings(this._actionRows.map((t,a)=>a===n?{...t,...e.detail.value}:t))}}
                    ></materia-form>
                  </div>`:""}
            </div>
          `)}
      `}_addMapping(){this._mapExpanded=this._actionRows.length,this._actionRows=[...this._actionRows,{state:""}]}_removeMapping(e){this._mapExpanded=null,this._writeMappings(this._actionRows.filter((t,n)=>n!==e))}_writeMappings(e){this._actionRows=e;const t=Object.fromEntries(e.filter(e=>e.state&&e.tap_action).map(e=>[e.state,e.tap_action])),n={...this._config};Object.keys(t).length?n.tap_action_map=t:delete n.tap_action_map,this._commit(n)}};class Rn extends(Vn(xt)){static styles=[xt.styles,this.mapStyles];inGroup=!1;_formData(){const e={variant:"filled",size:"m",shape:"round",layout:"inline",...this._config};return"both"===this._config?.confirm_direction&&(e.confirm_both=!0),!0===e.confirm&&(e.confirm="hold"),e.disabled_when??=e.disabled,e}_sectionsSignature(){return`${this._config?.confirm||""}|${this.hass?.locale?.language??""}`}_setField(e,t){if("confirm_both"===e)return super._setField("confirm_direction",t?"both":void 0);if("disabled_when"===e&&"disabled"in this._config){const{disabled:e,...t}=this._config;this._config=t}super._setField(e,t)}get _confirmFields(){const e=this.hass,t=!0===this._config?.confirm?"hold":this._config?.confirm;return[{name:"confirm",label:a("ed_btn_confirm",e),selector:{select:{mode:"dropdown",options:[{value:"hold",label:a("ed_btn_confirm_hold",e)},{value:"slide",label:a("ed_btn_confirm_slide",e)}]}}},..."hold"===t||"slide"===t?[{name:"confirm_both",label:a("ed_btn_confirm_both",e),selector:{boolean:{}}},"slide"===t?{name:"confirm_threshold",label:a("ed_btn_confirm_threshold",e),selector:{number:{min:.1,max:1,step:.05,mode:"slider"}}}:{name:"confirm_hold_ms",label:a("ed_btn_confirm_hold_ms",e),selector:{number:{min:200,max:3e3,step:50,mode:"box",unit_of_measurement:"ms"}}}]:[]]}get _sections(){return[{title:"e_button",icon:"mdi:gesture-tap-button",fields:[{name:"icon",template:!0,selector:{icon:{}},context:{icon_entity:"entity"}},{name:"label",template:!0,selector:{text:{}}},{name:"subtitle",label:"e_subtitle",template:!0,selector:{text:{}}},{name:"layout",label:"e_button_layout",selector:{select:{mode:"dropdown",options:[{value:"inline",label:"e_layout_inline"},{value:"stacked",label:"e_layout_stacked"}]}}},{name:"variant",selector:{select:{mode:"dropdown",options:[{value:"elevated",label:"e_elevated"},{value:"filled",label:"e_filled"},{value:"tonal",label:"e_tonal"},{value:"outlined",label:"e_outlined"},{value:"text",label:"e_text"}]}}},{name:"role",label:"e_color_role",helper:"e_unset_each_varian",selector:{select:{mode:"dropdown",options:[{value:"primary",label:"e_primary"},{value:"secondary",label:"e_secondary"},{value:"tertiary",label:"e_tertiary"},{value:"error",label:"gt_state_error"}]}}},...this.inGroup?[]:[{name:"size",selector:{select:{mode:"dropdown",options:[{value:"xs",label:"XS (32)"},{value:"s",label:"S (40)"},{value:"m",label:"M (56)"},{value:"l",label:"L (96)"},{value:"xl",label:"XL (136)"}]}}}],{name:"shape",selector:{select:{mode:"dropdown",options:[{value:"round",label:"e_round_pill"},{value:"square",label:"e_square"}]}}},{name:"wide",selector:{boolean:{}}},{name:"flex",label:a("ed_flex",this.hass),selector:{number:{min:0,max:12,step:.5,mode:"box"}}},{name:"entity",selector:{entity:{}}},wt]},{title:"e_behavior",icon:"mdi:tune",fields:[{name:"aria_label",label:"e_accessible_name",helper:"e_accessible_name_help",selector:{text:{}}},{name:"active_state",label:"e_active_state",helper:"e_state_s_consid",selector:{text:{}}},{name:"active",label:"e_active_templa_overri",template:!0,selector:{text:{}}},{name:"morph_on_active",label:"e_morph_shape_when",selector:{boolean:{}}},{name:"active_variant",label:"e_varian_when_active",selector:{select:{mode:"dropdown",options:["filled","tonal","outlined","elevated","text"]}}},...this._confirmFields]},{title:"e_sub_type_cycle",icon:"mdi:rotate-right",fields:[{name:"cycle",label:"e_cycle_options",selector:{object:{multiple:!0,label_field:"label",description_field:"icon",fields:{label:{label:a("e_sub_label",this.hass),selector:{text:{}}},icon:{label:a("e_icon",this.hass),selector:{icon:{}}},value:{label:a("e_cycle_value",this.hass),selector:{text:{}}},tap_action:{label:a("sched_action",this.hass),selector:{ui_action:{}}}}}}},{name:"cycle_attribute",label:"e_cycle_attribute",helper:"e_cycle_attribute_help",selector:{text:{}}},{name:"cycle_delay",label:"e_cycle_delay",selector:{number:{min:0,max:5e3,step:100,mode:"box",unit_of_measurement:"ms"}}}]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",label:"e_defaul_action",selector:{ui_action:{}}}]}]}_renderExtra(){return this._renderActionMap()}}customElements.define("materia-button-editor",Rn);class Nn extends xt{static properties={_expandedButton:{state:!0},_expandedOption:{state:!0}};static styles=[xt.styles,i`
      .section-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin: 16px 0 8px;
        font-weight: 600;
        font-size: 14px;
      }
      .button-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .button-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
        cursor: pointer;
      }
      .button-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
      }
      .button-body {
        padding: 8px 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .opt-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 8px;
        font-weight: 600;
        font-size: 13px;
      }
      .opt-header .hint {
        font-weight: 400;
        font-size: 11px;
        opacity: 0.7;
      }
      .opt-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 10px;
        margin-top: 6px;
        overflow: hidden;
      }
      .opt-row {
        display: flex;
        align-items: center;
        gap: 2px;
        padding: 2px 2px 2px 10px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .opt-row span {
        flex: 1;
        font-size: 12px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .opt-body {
        padding: 8px 10px 10px;
      }
    `];setConfig(e){super.setConfig(e),this._expandedButton??=null}_formData(){return{gap:8,padding:4,...this._config}}get _sections(){return[{title:"e_layout",icon:"mdi:tune",fields:[]}]}_renderExtra(){const e=this._config.buttons||[];return t`
      <div class="section-header">
        <span>${a("e_buttons",this.hass)}</span>
        <ha-icon-button @click=${this._addButton}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>

      ${oe((e,t)=>this._moveButton(e,t),e.map((e,n)=>t`
          <div class="button-card">
            <div class="button-header" @click=${()=>this._toggleButton(n)}>
              <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
              <span>${e.icon&&!ut(e.icon)?e.icon:a("e_button_n",this.hass,{n:n+1})}${e.options?.length?` · ${a("e_split",this.hass)}`:""}</span>
              <ha-icon-button @click=${e=>{e.stopPropagation(),this._toggleButton(n)}}>
                <ha-icon icon=${this._expandedButton===n?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
              </ha-icon-button>
              <ha-icon-button @click=${e=>{e.stopPropagation(),this._removeButton(n)}}>
                <ha-icon icon="mdi:delete"></ha-icon>
              </ha-icon-button>
            </div>
            ${this._expandedButton===n?t`
                  <div class="button-body">
                    <materia-button-editor
                      .hass=${this.hass}
                      ${Wn(t=>{t&&t.__materiaIdx!==n&&(t.__materiaIdx=n,t.setConfig(e))})}
                      @config-changed=${e=>{e.stopPropagation(),this._buttonChanged(n,e.detail.config)}}
                    ></materia-button-editor>

                    <div class="opt-header">
                      <span>${a("e_menu_options",this.hass)} <span class="hint">${a("e_menu_options_hint",this.hass)}</span></span>
                      <ha-icon-button @click=${e=>{e.stopPropagation(),this._addOption(n)}}>
                        <ha-icon icon="mdi:plus"></ha-icon>
                      </ha-icon-button>
                    </div>
                    ${e.options?.length?t`<ha-form
                          .hass=${this.hass}
                          .data=${{menu_position:e.menu_position||"bottom-right"}}
                          .schema=${d([{name:"menu_position",label:"e_menu_alignm",selector:{select:{mode:"dropdown",options:[{value:"bottom-right",label:"e_below_right_aligne"},{value:"bottom-left",label:"e_below_left_aligne"},{value:"top-right",label:"e_above_right_aligne"},{value:"top-left",label:"e_above_left_aligne"}]}}}],this.hass)}
                          .computeLabel=${ne}
                          .computeHelper=${ae}
                          @value-changed=${t=>this._buttonChanged(n,{...e,menu_position:t.detail.value.menu_position})}
                        ></ha-form>`:""}
                    ${oe((e,t)=>this._moveOption(n,e,t),(e.options||[]).map((e,o)=>t`
                          <div class="opt-card">
                            <div class="opt-row">
                              <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
                              <span>${e.label||(e.icon&&!ut(e.icon)?e.icon:a("e_option_n",this.hass,{n:o+1}))}</span>
                              <ha-icon-button @click=${()=>this._toggleOption(o)}>
                                <ha-icon icon=${this._expandedOption===o?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
                              </ha-icon-button>
                              <ha-icon-button @click=${()=>this._removeOption(n,o)}>
                                <ha-icon icon="mdi:delete"></ha-icon>
                              </ha-icon-button>
                            </div>
                            ${this._expandedOption===o?t`
                                  <div class="opt-body">
                                    <materia-form
                                      .hass=${this.hass}
                                      .data=${e}
                                      .schema=${d(this._optionSchema(e),this.hass)}
                                      .computeLabel=${ne}
                                      .computeHelper=${ae}
                                      @value-changed=${e=>this._optionChanged(n,o,e.detail.value)}
                                    ></materia-form>
                                  </div>
                                `:""}
                          </div>
                        `))}
                  </div>
                `:""}
          </div>
        `))}
    `}_moveButton(e,t){const n=[...this._config.buttons||[]],[a]=n.splice(e,1);n.splice(t,0,a),this._expandedButton=null,this._commit({...this._config,buttons:n})}_toggleButton(e){this._expandedButton=this._expandedButton===e?null:e}_addButton(){const e=[...this._config.buttons||[],{icon:"mdi:star",variant:"filled",size:"default"}];this._expandedButton=e.length-1,this._commit({...this._config,buttons:e})}_removeButton(e){const t=[...this._config.buttons||[]];t.splice(e,1),this._expandedButton===e&&(this._expandedButton=null),this._commit({...this._config,buttons:t})}_buttonChanged(e,t){const n=[...this._config.buttons||[]],a=n[e]?.options;n[e]=a&&!t.options?{...t,options:a}:t,this._commit({...this._config,buttons:n})}_optionSchema(e){return[ut(e?.icon)?{name:"icon",selector:{template:{}}}:{name:"icon",selector:{icon:{}}},{name:"label",selector:{text:{}}},{name:"tap_action",label:"sched_action",selector:{ui_action:{}}}]}_withButtonOptions(e,t){const n=[...this._config.buttons||[]],a={...n[e]},o=[...a.options||[]];t(o),o.length?a.options=o:delete a.options,n[e]=a,this._commit({...this._config,buttons:n})}_addOption(e){this._withButtonOptions(e,e=>{e.push({icon:"mdi:circle-outline"}),this._expandedOption=e.length-1})}_removeOption(e,t){this._expandedOption===t&&(this._expandedOption=null),this._withButtonOptions(e,e=>e.splice(t,1))}_moveOption(e,t,n){this._withButtonOptions(e,e=>{const[a]=e.splice(t,1);e.splice(n,0,a)}),this._expandedOption===t&&(this._expandedOption=n)}_optionChanged(e,t,n){this._withButtonOptions(e,e=>{e[t]={...e[t],...n}})}_toggleOption(e){this._expandedOption=this._expandedOption===e?null:e}}customElements.define("materia-icon-row-editor",Nn);const Gn={text:{}};class qn extends r{static properties={hass:{attribute:!1},label:{},value:{},helper:{},_draft:{state:!0}};static styles=i`
    :host,
    ha-selector {
      display: block;
      width: 100%;
    }
  `;willUpdate(e){e.has("value")&&(this._draft=void 0)}_commit(){const e=this._draft;void 0!==e&&(this._draft=void 0,e!==(this.value??"")&&this.dispatchEvent(new CustomEvent("value-changed",{detail:{value:e},bubbles:!0,composed:!0})))}render(){return t`<ha-selector
      .hass=${this.hass}
      .selector=${Gn}
      .label=${this.label}
      .helper=${this.helper}
      .required=${!1}
      .value=${this._draft??this.value??""}
      @value-changed=${e=>{e.stopPropagation(),this._draft=e.detail.value??""}}
      @focusout=${this._commit}
      @keydown=${e=>"Enter"===e.key&&this._commit()}
    ></ha-selector>`}}customElements.define("materia-draft-text",qn);const Kn=e=>{const t={};for(const{from:n,to:a}of e)n&&(t[n]=a??"");return t};class Un extends xt{static styles=[xt.styles,i`
      .remap-row {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
      }
      .remap-row materia-draft-text {
        flex: 1;
        min-width: 0;
      }
      .remap-arrow {
        flex: none;
        opacity: 0.5;
        --mdc-icon-size: 18px;
      }
      .remap-note {
        font-size: 12px;
        opacity: 0.65;
        padding: 0 4px 4px;
      }
    `];_formData(){return{gesture:"slide",shape:!0,shape_style:"cookie9",initial_locked:!0,unlock_service:"unlock",hold_ms:800,threshold:.55,pending_timeout_ms:1e4,...this._config}}_sectionsSignature(){return`${this._config?.gesture||"slide"}|${this._config?.entity?.split(".")[0]||""}|${this._config?.open_action?"o":""}|${!1!==this._config?.shape}`}get _sections(){const e="hold"===this._config?.gesture,t=!!this._config?.entity,n=!!this._config?.entity?.startsWith("lock."),a=!!this._config?.open_action;return[{title:"e_setup",icon:"mdi:tune",fields:[{name:"entity",label:"e_lock_option",helper:"e_leave_empty_run",selector:{entity:{domain:["lock","switch","input_boolean"]}}},...n?[{name:"unlock_service",label:"e_unlatc_servic",helper:"e_open_for_strike",selector:{select:{mode:"dropdown",options:[{value:"unlock",label:"e_unlock_lock_unlock"},{value:"open",label:"e_open_lock_open"}]}}}]:[],{name:"gesture",label:"e_commit_gestur",selector:{select:{mode:"dropdown",options:[{value:"slide",label:"e_slide_handle_across"},{value:"hold",label:"e_press_hold"}]}}},{name:"shape",label:"e_show_morphi_lock",selector:{boolean:{}}},...!1===this._config?.shape?[]:[{name:"shape_style",label:"e_lock_shape",selector:{select:{mode:"dropdown",options:[{value:"cookie9",label:"e_lock_shape_cookie"},{value:"squircle",label:"e_lock_shape_square"},{value:"pill",label:"e_lock_shape_concave"},{value:"gem",label:"e_lock_shape_gem"}]}}}]]},{title:"e_open_button",icon:"mdi:door-open",expanded:a,fields:[{name:"open_action",label:"e_open_action",helper:"e_separa_extra_action",selector:{ui_action:{default_action:"none"}}},...a?[{name:"open_button_icon",label:"e_icon_defaul_door",selector:{icon:{}}},{name:"open_button_label",label:"e_label_defaul_open",selector:{text:{}}}]:[]]},{title:"e_behaviour",icon:"mdi:cog-outline",fields:[...e?[{name:"hold_ms",label:"e_hold_for_ms",helper:"e_keep_above_500ms",selector:{number:{min:300,max:5e3,step:50,mode:"box"}}}]:[{name:"threshold",label:"e_fracti_track_cross",selector:{number:{min:.2,max:1,step:.05,mode:"box"}}}],...t?[{name:"locked_state",label:"e_state_means_locked",helper:"e_defaul_locked_for",selector:{text:{}}},{name:"pending_timeout_ms",label:"e_give_up_waitin3",selector:{number:{min:1e3,max:6e4,step:500,mode:"box"}}}]:[{name:"initial_locked",label:"e_start_out_locked",selector:{boolean:{}}}]]},{title:"e_labels",icon:"mdi:text-short",fields:[...e?[{name:"unlock_hold_hint",label:"e_while_locked_defaul",selector:{text:{}}},{name:"lock_hold_hint",label:"e_while_unlock_defaul",selector:{text:{}}}]:[{name:"unlock_hint",label:"e_while_locked_defaul2",selector:{text:{}}},{name:"lock_hint",label:"e_while_unlock_defaul2",selector:{text:{}}}],...t?[{name:"locking_label",label:"e_while_lockin_defaul",selector:{text:{}}},{name:"unlocking_label",label:"e_while_unlock_defaul3",selector:{text:{}}},{name:"jammed_label",label:"e_when_jammed_defaul",selector:{text:{}}}]:[{name:"demo_label",label:"e_self_contai_note",selector:{text:{}}}]]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"unlocked_color",label:"e_backgr_while_unlock",color:!0,selector:{text:{}}},{name:"unlocked_color_on",label:"e_text_while_unlock",color:!0,selector:{text:{}}},{name:"locked_color",label:"e_backgr_while_locked",color:!0,selector:{text:{}}},{name:"locked_color_on",label:"e_text_while_locked",color:!0,selector:{text:{}}},{name:"accent",label:"e_accent_locked_glyph",color:!0,selector:{text:{}}},{name:"accent_on",label:"e_ink_on_accent2",color:!0,selector:{text:{}}},{name:"locked_icon",label:"e_icon_while_locked",selector:{icon:{}}},{name:"unlocked_icon",label:"e_icon_while_unlock",selector:{icon:{}}},...t?[{name:"open_icon",label:"e_icon_while_litera",helper:"e_rides_on_top",selector:{icon:{}}},{name:"jammed_color",label:"e_backgr_while_jammed",color:!0,selector:{text:{}}},{name:"jammed_color_on",label:"e_text_while_jammed",color:!0,selector:{text:{}}},{name:"jammed_icon",label:"e_icon_while_jammed",selector:{icon:{}}}]:[]]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",label:"e_tappin_shape",selector:{ui_action:{default_action:t?"more-info":"none"}}}]}]}get _showRemapList(){return!!this._config?.entity}_remapEntries(){const e=this._config?.state_remap||{};return this._remap&&JSON.stringify(Kn(this._remap))===JSON.stringify(e)||(this._remap=Object.entries(e).map(([e,t])=>({from:e,to:t}))),this._remap}_commitRemap(e){this._remap=e;const t=Kn(e),n={...this._config,state_remap:t};Object.keys(t).length||delete n.state_remap,this._commit(n),this.requestUpdate()}_addRemap(){this._commitRemap([...this._remapEntries(),{from:"",to:""}])}_removeRemap(e){const t=[...this._remapEntries()];t.splice(e,1),this._commitRemap(t)}_updateRemapFrom(e,t){const n=[...this._remapEntries()];n[e]={...n[e],from:t},this._commitRemap(n)}_updateRemapTo(e,t){const n=[...this._remapEntries()];n[e]={...n[e],to:t},this._commitRemap(n)}_renderExtra(){if(!this._showRemapList)return"";const e=this._remapEntries();return t`
      <div class="options-header" style="display:flex;align-items:center;justify-content:space-between;margin-top:16px;font-weight:600;font-size:14px;">
        <span>${a("e_state_skips",this.hass)}</span>
        <ha-icon-button @click=${this._addRemap}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>
      <div class="remap-note">${a("e_state_skips_note",this.hass)}</div>
      ${e.map((e,n)=>t`
          <div class="remap-row">
            <materia-draft-text
              .hass=${this.hass}
              .label=${a("e_from_raw",this.hass)}
              .value=${e.from}
              @value-changed=${e=>{e.stopPropagation(),this._updateRemapFrom(n,e.detail.value)}}
            ></materia-draft-text>
            <ha-icon class="remap-arrow" icon="mdi:arrow-right"></ha-icon>
            <materia-draft-text
              .hass=${this.hass}
              .label=${a("e_to",this.hass)}
              .value=${e.to}
              @value-changed=${e=>{e.stopPropagation(),this._updateRemapTo(n,e.detail.value)}}
            ></materia-draft-text>
            <ha-icon-button @click=${()=>this._removeRemap(n)}>
              <ha-icon icon="mdi:delete"></ha-icon>
            </ha-icon-button>
          </div>
        `)}
    `}}customElements.define("materia-lock-editor",Un);const Zn=(e={})=>"moment"===e.presentation||"datetime"===e.presentation?e.presentation:"manager"===e.presentation||!0===e.manage_schedules||Array.isArray(e.targets)?"manager":"sheet"===e.presentation?"sheet":"inline",Jn=e=>null==e||""===e||"object"==typeof e&&!Object.keys(e).length,Qn=e=>{for(const[t,n]of Object.entries(e))Jn(n)&&delete e[t];return e},Xn=e=>{if(e&&"object"==typeof e){if(null!=e.perform_action||e.action)return e;if(e.service)return Qn({action:"perform-action",perform_action:e.service,target:e.entity_id?{entity_id:e.entity_id}:void 0,data:e.service_data})}},Yn=(e,t)=>JSON.stringify(e??null)===JSON.stringify(t??null),ea=(e,t)=>{const n=Math.round(Number(e)||0);if(!n)return a("sched_at_moment",t);const{hours:o,minutes:l}=ta(n),i=[o?a("sched_unit_h",t,{n:o}):"",l?a("sched_unit_min",t,{n:l}):""].filter(Boolean).join(" ");return a(n<0?"sched_before":"sched_after",t,{d:i})},ta=e=>{const t=Math.abs(Math.round(Number(e)||0));return{hours:Math.floor(t/60),minutes:t%60}},na=e=>e&&"object"==typeof e?Math.round(1440*(Number(e.days)||0)+60*(Number(e.hours)||0)+(Number(e.minutes)||0)+(Number(e.seconds)||0)/60):0,aa=e=>Xn(e?.action??(Array.isArray(e?.actions)?e.actions[0]:e?.actions)),oa=(e={})=>{const t=Number(e.offset_minutes??e.offset??0)||0;return Qn({name:e.name??e.label,action:aa(e),when:t<0?"before":t>0?"after":"at",offset:t?ta(t):void 0})},la=e=>{const t=/^(\d+(?:\.\d+)?)\s*(m|h|d)$/i.exec(String(e??"").trim());if(!t)return;const n=parseFloat(t[1]),a=t[2].toLowerCase();if("d"===a&&Number.isInteger(n))return{days:n,hours:0,minutes:0};const o=Math.round(n*("d"===a?1440:"h"===a?60:1));return{days:Math.floor(o/1440),hours:Math.floor(o%1440/60),minutes:o%60}},ia=(e={})=>null!=e.weekday?`w${e.weekday}`:null!=e.days&&1===Number(e.days)?"tomorrow":null!=e.days?`d${Number(e.days)}`:"next",sa=(e={})=>null!=e.at||null==e.offset?Qn({label:e.label,kind:"at",at:e.at?`${String(e.at).padStart(5,"0")}:00`:void 0,day:ia(e),tap_action:e.tap_action}):Qn({label:e.label,kind:"in",in:la(e.offset),tap_action:e.tap_action}),ra=(e={},t={})=>{const n={...e};for(const e of["label","offset","at","days","weekday","tap_action"])delete n[e];if(t.label&&(n.label=t.label),t.tap_action&&(n.tap_action=t.tap_action),"in"===t.kind){const e=(e=>{const t=na(e);if(!(t<=0))return t%1440==0?t/1440+"d":t%60==0?t/60+"h":`${t}m`})(t.in);return e&&(n.offset=e),n}t.at&&(n.at=String(t.at).slice(0,5));const a=t.day||"next";return"tomorrow"===a?n.days=1:/^d\d+$/.test(a)?n.days=Number(a.slice(1)):/^w[1-7]$/.test(a)&&(n.weekday=Number(a.slice(1))),n},_a=(e={})=>Qn({label:e.label??e.name,secondary:e.secondary??e.sub,icon:e.icon,tap_action:e.tap_action}),ca=(e={},t={})=>{const n={...e};for(const e of["label","name","secondary","sub","icon","tap_action"])delete n[e];return Qn({...n,...t})},da=e=>"string"==typeof e?{entity:e}:{...e||{}},ma=(e,t={})=>{const n={...da(e)};for(const e of["entity","name","icon"])delete n[e];return Qn({...n,...t})},ha=e=>{const t="string"==typeof e?{service:e}:e||{};return Qn({label:t.label,icon:t.icon,action:t.service?Qn({action:"perform-action",perform_action:t.service,data:t.service_data}):void 0})},pa=(e,t={})=>{const n="string"==typeof e?{}:{...e||{}};for(const e of["label","icon","service","service_data"])delete n[e];const a={...t.action?.data||{}};return delete a.entity_id,Qn({...n,label:t.label,icon:t.icon,service:t.action?.perform_action??t.action?.service,service_data:Object.keys(a).length?a:void 0})},ua=e=>Qn({action:Xn(e)}),ba=(e,t={})=>Yn(t.action,Xn(e))?e:t.action||{},ga={ui_action:{actions:["perform-action"],default_action:"perform-action"}},fa=[{name:"action",label:"sched_action",selector:ga},{name:"when",label:"e_step_when",selector:{select:{mode:"dropdown",options:[{value:"at",label:"e_step_at"},{value:"before",label:"e_step_before"},{value:"after",label:"e_step_after"}]}}},{name:"name",label:"e_step_name",selector:{text:{}}}],va=[fa[0],fa[1],{name:"offset",label:"e_step_offset",selector:{duration:{}}},fa[2]],ya=[{name:"label",label:"e_label",selector:{text:{}}},{name:"secondary",label:"e_trigger_sub",selector:{text:{}}},{name:"icon",label:"e_icon",selector:{icon:{}}},{name:"tap_action",label:"e_trigger_action",selector:{ui_action:{}}}],wa=[{name:"entity",label:"e_entity",selector:{entity:{}}},{name:"name",label:"e_name",selector:{text:{}}},{name:"icon",label:"e_icon",selector:{icon:{}}}],xa=[{name:"action",label:"sched_action",selector:ga},{name:"label",label:"e_label",selector:{text:{}}},{name:"icon",label:"e_icon",selector:{icon:{}}}],ka=[{name:"name",label:"e_name",selector:{text:{}}},{name:"icon",label:"e_icon",selector:{icon:{}}}],$a=[{name:"action",label:"sched_action",selector:ga}],Sa={},za=(e,{items:n,schema:a,itemLabel:o,toForm:l,fromForm:i,newItem:s,addLabel:r,itemExtra:_,write:c})=>t`
  <materia-item-list-editor
    .hass=${e}
    .items=${Array.isArray(n)?n:[]}
    .schema=${a}
    .itemLabel=${o}
    .toForm=${l}
    .fromForm=${i}
    .newItem=${s}
    .itemExtra=${_}
    addLabel=${r}
    @value-changed=${e=>{e.stopPropagation(),c(e.detail.value?.length?e.detail.value:void 0)}}
  ></materia-item-list-editor>
`,Ea=(e,t,n,a)=>za(e,{items:t,schema:e=>"at"===oa(e).when?fa:va,itemLabel:t=>((e,t)=>{const n=e?.name||e?.label||M(t,e?.action??e?.actions??[]);return[ea(e?.offset_minutes??e?.offset,t),n].filter(Boolean).join(" · ")})(t,e),toForm:oa,fromForm:(e,t)=>((e={},t={})=>{const n={...e};delete n.label,delete n.offset,t.name?n.name=t.name:delete n.name;const a="at"!==t.when&&t.when?na(t.offset):0;return n.offset_minutes="before"===t.when&&a?-a:a,Yn(t.action,aa(e))||(delete n.actions,t.action?n.action=t.action:delete n.action),n})(e,"at"===t.when||t.offset?t:{...t,offset:{hours:1}}),newItem:()=>({offset_minutes:0}),addLabel:a,write:n}),Aa=()=>Math.random().toString(36).slice(2,8);customElements.define("materia-schedule-editor",class extends xt{_formData(){return{editor_presentation:"inline",schedule_types:["window"],show_time:!0,show_triggers:!0,default_mode:"clock",...this._config,presentation:Zn(this._config)}}_sectionsSignature(){const e=this._config||{};return`${Zn(e)}|${[e.schedule_types??"window"].flat().includes("plan")}|${!1!==e.show_triggers}`}_fieldChanged(e,t){if("presentation"!==e)return super._fieldChanged(e,t);t.stopPropagation();const n=t.detail?.value;n&&n!==Zn(this._config)&&this._commit(((e,t,n)=>{const a={...e,presentation:t};return"manager"!==t&&(delete a.manage_schedules,delete a.targets),"moment"!==t||a.manager_tag||(a.manager_tag=n()),a})(this._config,n,()=>`materia_moment_${Aa()}`))}_list(e,t){return{name:e,render:n=>t(n,t=>this._setField(e,t))}}get _presetsField(){const e=!["moment","datetime"].includes(Zn(this._config));return this._list("presets",(t,n)=>za(this.hass,{items:t,schema:t=>((e,t,n)=>{const o=sa(t),l=c(e),i=/^d\d+$/.test(o.day||"")?o.day:"",s=`${l}|${o.kind}|${i}|${n}`;if(Sa[s])return Sa[s];const r=new Intl.DateTimeFormat(l,{weekday:"long"}),_=[{value:"next",label:a("e_preset_next",e)},{value:"tomorrow",label:a("sched_preset_tomorrow",e)},...[1,2,3,4,5,6,7].map(e=>({value:`w${e}`,label:r.format(new Date(2024,0,e))})),...i?[{value:i,label:a("e_preset_in_days",e,{n:i.slice(1)})}]:[]];return Sa[s]=[{name:"label",label:"e_label",selector:{text:{}}},{name:"kind",label:"e_preset_kind",selector:{select:{mode:"dropdown",options:[{value:"in",label:"e_preset_in"},{value:"at",label:"e_preset_at"}]}}},..."in"===o.kind?[{name:"in",label:"e_preset_in_value",selector:{duration:{enable_day:!0}}}]:[{name:"at",label:"e_preset_at_value",selector:{time:{}}},{name:"day",label:"e_preset_day",selector:{select:{mode:"dropdown",options:_}}}],...n?[{name:"tap_action",label:"e_preset_action",selector:{ui_action:{}}}]:[]]})(this.hass,t,e),itemLabel:e=>e?.label,toForm:sa,fromForm:(e,t)=>ra(e,"in"!==t.kind||t.in||e.offset?t:{...t,in:{hours:1}}),newItem:()=>({offset:"1h"}),addLabel:"e_presets",write:n}))}get _triggersField(){return this._list("triggers",(e,t)=>za(this.hass,{items:e,schema:ya,itemLabel:e=>e?.label||e?.name,toForm:_a,fromForm:ca,newItem:()=>({key:`t_${Aa()}`,icon:"m3of:sensors"}),addLabel:"e_non_clock_trigge",write:t}))}_actionsField(e,t){return this._list(e,(e,n)=>za(this.hass,{items:e,schema:$a,itemLabel:e=>((e,t)=>M(e,t))(this.hass,e),toForm:ua,fromForm:ba,newItem:()=>({}),addLabel:t,write:n}))}get _targetsField(){const e=this.hass;return this._list("targets",(t,n)=>za(e,{items:t,schema:wa,itemLabel:t=>{const n=da(t);return n.name||(a=e,o=n.entity,a?.states?.[o]?.attributes?.friendly_name||o);var a,o},toForm:da,fromForm:ma,newItem:()=>({}),addLabel:"e_device_friend_action",itemExtra:(t,n)=>za(e,{items:da(t).actions,schema:xa,itemLabel:t=>"string"==typeof t?I(e,t):t?.label||(t?.service?I(e,t.service):""),toForm:ha,fromForm:pa,newItem:()=>({}),addLabel:"e_target_actions",write:e=>{const a=da(t);e?a.actions=e:delete a.actions,n(a)}}),write:n}))}get _plansField(){const e=this.hass;return this._list("plans",(t,n)=>za(e,{items:t,schema:ka,itemLabel:e=>e?.name||e?.label,newItem:()=>({key:`plan_${Aa()}`,phases:[]}),addLabel:"e_multi_step_plans",itemExtra:(t,n)=>Ea(e,t?.phases,e=>n({...t,phases:e||[]}),"e_plan_steps"),write:n}))}get _sections(){const e=Zn(this._config),t={name:"presentation",label:"e_card_purpose",helper:"e_card_purpose_helper",selector:{select:{mode:"dropdown",options:[{value:"moment",label:"e_purpose_moment"},{value:"datetime",label:"e_purpose_datetime"},{value:"manager",label:"e_manage_list_add"},{value:"inline",label:"e_inline_collap_strip"},{value:"sheet",label:"e_sheet_always_open"}]}}},n=[{name:"empty_label",label:"e_strip_title_when",selector:{text:{}}},{name:"empty_sub",label:"e_strip_sub_line",selector:{text:{}}}],a=(e,t)=>({title:"e_triggers",secondary:e,icon:"mdi:sensors",expanded:!1,fields:t}),o=[{name:"name",label:"e_title",helper:"e_moment_name_helper",selector:{text:{}}},{name:"icon",label:"e_icon",selector:{icon:{placeholder:"mdi:calendar-clock"}}}];if("datetime"===e)return[{title:"e_setup",icon:"mdi:tune",expanded:!0,fields:[t,{name:"datetime_entity",label:"e_datetime_entity",helper:"e_datetime_entity_helper",selector:{entity:{domain:"input_datetime"}}},...o]},{title:"e_labels",icon:"mdi:label-outline",expanded:!1,fields:n},{title:"e_quick_picks",secondary:"e_optional",icon:"mdi:clock-fast",expanded:!1,fields:[this._presetsField]}];if("moment"===e)return[{title:"e_setup",icon:"mdi:tune",expanded:!0,fields:[t,...o,this._list("steps",(e,t)=>Ea(this.hass,e,t,"e_moment_steps"))]},{title:"e_labels",icon:"mdi:label-outline",expanded:!1,fields:n},{title:"e_quick_picks",secondary:"e_optional",icon:"mdi:clock-fast",expanded:!1,fields:[this._presetsField]},a("e_optional",[this._triggersField]),{title:"e_advanced",icon:"mdi:cog-outline",expanded:!1,fields:[{name:"manager_tag",label:"e_schedu_group",helper:"e_friend_intern_tag",selector:{text:{}}}]}];if("manager"===e){const e=[this._config?.schedule_types??"window"].flat();return[{title:"e_setup",icon:"mdi:tune",expanded:!0,fields:[t,{name:"name",label:"e_title",selector:{text:{}}},{name:"schedule_types",label:"e_schedu_people_may",selector:{select:{multiple:!0,options:[{value:"window",label:"e_recurr_start_end"},{value:"once",label:"e_one_time_action"},{value:"plan",label:"e_multi_step_plan"}]}}},this._targetsField,...e.includes("plan")?[this._plansField]:[]]},{title:"e_advanced",icon:"mdi:cog-outline",expanded:!1,fields:[{name:"editor_presentation",label:"e_open_schedu_editor",helper:"e_popup_keeps_dashbo",selector:{select:{mode:"dropdown",options:[{value:"popup",label:"e_popup"},{value:"inline",label:"e_expand_inline"}]}}},{name:"schedule_entities",label:"e_additi_schedu_entiti",helper:"e_option_explic_switch",selector:{entity:{domain:"switch",multiple:!0}}},{name:"manager_tag",label:"e_schedu_group",helper:"e_friend_intern_tag",selector:{text:{}}}]}]}return[{title:"e_setup",icon:"mdi:tune",expanded:!0,fields:[t,{name:"name",label:"e_eyebro_above_chosen",helper:"e_what_being_schedu",selector:{text:{}}},...n,{name:"confirm_action",label:"e_on_confir",helper:"e_use_dateti_date",selector:{ui_action:{default_action:"none"}}},{name:"pending",label:"e_sched_pending",helper:"e_sched_pending_help",template:!0,selector:{text:{}}},{name:"clear_action",label:"e_sched_clear_action",selector:{ui_action:{default_action:"none"}}}]},{title:"e_quick_picks",secondary:"e_presets_builtin",icon:"mdi:clock-fast",expanded:!1,fields:[this._presetsField]},a("e_triggers_builtin",[{name:"show_time",label:"e_sched_show_time",selector:{boolean:{}}},{name:"show_triggers",label:"e_show_when_tab",helper:"e_disabl_for_straig",selector:{boolean:{}}},...!1===this._config?.show_triggers?[]:[{name:"default_mode",label:"e_sched_first_tab",selector:{select:{mode:"dropdown",options:[{value:"clock",label:"sched_at_a_time"},{value:"event",label:"sched_when_ellipsis"}]}}}],{name:"trigger_action",label:"e_on_confir_trigge",helper:"e_falls_back_confir",selector:{ui_action:{default_action:"none"}}},this._triggersField]),{title:"e_window",icon:"mdi:clock-start",expanded:!1,fields:[{name:"schedule_entity",label:"e_schedu_entity",helper:"e_switch_schedu_entity",selector:{entity:{domain:"switch"}}},{name:"show_stop",label:"e_start_stop_window",helper:"e_for_drivin_custom",selector:{boolean:{}}},this._actionsField("actions","e_start_action"),this._actionsField("end_actions","e_end_action")]},{title:"e_advanced",icon:"mdi:cog-outline",expanded:!1,fields:[{name:"close_action",label:"e_how_dismis_modal",helper:"e_sheet_presen_only",selector:{ui_action:{default_action:"none"}}}]}]}});const ja=Z,Ta=e=>e?.members||(e?.climate?[{entity:e.climate}]:[]),Ca=new Map,La=(e,t)=>Ca.has(e)?Ca.get(e):Ca.set(e,t()).get(e),Oa=e=>{const t={...e};for(const e of Object.keys(t))""!==t[e]&&null!=t[e]||delete t[e];return t};class Fa extends xt{get _sections(){return[{title:"e_content",icon:"mdi:calendar-clock",fields:[{name:"title",label:"ed_ws_title",helper:"ed_ws_title_help",selector:{text:{}}}]}]}get _groups(){return this._config.groups||this._config.rooms||[]}_setGroups(e){const{rooms:t,...n}=this._config,a={...n,groups:e},o=W(n.plans,this._groups,e);o&&(a.plans=o),this._commit(a)}async _loadWeeks(){if(!this._weeks&&this.hass){this._weeks={};try{const e=await this.hass.callWS({type:"schedule/list"});this._weeks=Object.fromEntries((e||[]).map(e=>[`schedule.${e.id}`,e]))}catch{}}}_name(e){return this.hass?.states?.[e]?.attributes?.friendly_name||e||""}_members(e,n){const o=this.hass?.config?.unit_system?.temperature||"°C",l=Ta(e);return l.length?t`<materia-item-list-editor
      .hass=${this.hass}
      .items=${l}
      .schema=${e=>((e,t)=>La(`m${e}${t}`,()=>[{name:"name",label:"ed_ws_member_name",selector:{text:{}}},{name:"icon",label:"ed_ws_icon",selector:{icon:{}}},...e?[{name:"default_temperature",label:"ed_ws_default_temp",helper:"ed_ws_default_temp_help",selector:{number:{min:5,max:35,step:.5,mode:"box",unit_of_measurement:t}}},{name:"quick",label:"ed_ws_quick",selector:{select:{multiple:!0,custom_value:!0,options:[]}}}]:[]]))(String(e?.entity||"").startsWith("climate."),o)}
      .itemLabel=${e=>e?.name||this._name(e?.entity)||a("ed_ws_entity",this.hass)}
      .toForm=${e=>({...e,default_temperature:e?.defaults?.temperature})}
      .fromForm=${(e,t)=>{const{default_temperature:n,...a}=t,o=Oa({...e,...a}),l={...e?.defaults||{}};return null==n||""===n?delete l.temperature:l.temperature=n,Object.keys(l).length?o.defaults=l:delete o.defaults,o}}
      fixed
      addLabel="ed_ws_devices"
      @value-changed=${t=>{t.stopPropagation();const{climate:a,...o}=e;n({...o,members:t.detail.value||[]})}}
    ></materia-item-list-editor>`:""}_presets(e,n){return t`<materia-item-list-editor
      .hass=${this.hass}
      .items=${e.presets||[]}
      .schema=${e=>{return La(`p${t=!e?.periods}`,()=>[{name:"name",label:"ed_ws_preset_name",selector:{text:{}}},{name:"kind",label:"ed_ws_preset_kind",helper:"ed_ws_preset_kind_help",required:!0,selector:{select:{mode:"dropdown",options:[{value:"card",label:"ed_ws_preset_card"},{value:"helper",label:"ed_ws_preset_helper"}]}}},...t?[{name:"schedule",label:"ed_ws_preset_schedule",helper:"ed_ws_preset_schedule_help",required:!0,selector:{entity:{domain:"schedule"}}},{name:"source_day",label:"ed_ws_source_day",helper:"ed_ws_source_day_help",selector:{select:{mode:"dropdown",options:[{value:"",label:"ed_ws_source_day_auto"},...ja.map(e=>({value:e,label:`ed_ws_day_${e}`}))]}}}]:[]]);var t}}
      .itemLabel=${e=>e?.name||this._name(e?.schedule)||a("ed_ws_preset",this.hass)}
      .toForm=${e=>({source_day:"",...e,kind:e?.periods?"card":"helper"})}
      .fromForm=${(e,{kind:t,...n})=>{const a=Oa({...e,...n});if("helper"===t)return delete a.periods,a;if(a.periods)return a;if(!a.schedule)return{...a,periods:[]};const o=this._weeks?.[a.schedule];return o?H(a,o):a}}
      .newItem=${()=>({name:"",periods:[]})}
      .itemExtra=${(t,n)=>t?.periods?this._periods(e,t,n):""}
      addLabel="ed_ws_presets"
      @value-changed=${t=>{t.stopPropagation();const a=t.detail.value||[],o={...e,presets:a};a.length||delete o.presets,n(o)}}
    ></materia-item-list-editor>`}_periods(e,n,a){return t`<materia-weekly-scheduler
      style="display:block;margin-top:16px"
      .hass=${this.hass}
      .pattern=${this._pattern(e,n)}
      @periods-changed=${e=>{e.stopPropagation(),a({...n,periods:e.detail.periods})}}
    ></materia-weekly-scheduler>`}_pattern(e,t){const{presets:n,...a}=e;return La(`pattern${JSON.stringify([a,t.periods])}`,()=>({group:a,periods:t.periods}))}_planSchema(){return[{name:"name",label:"ed_ws_plan_name",selector:{text:{}}},...this._groups.map((e,t)=>({name:`g${t}`,label:e.name||this._name(e.schedule)||`${a("ed_ws_group",this.hass)} ${t+1}`,selector:{select:{mode:"dropdown",options:[{value:"",label:a("ed_ws_plan_skip",this.hass)},...(e.presets||[]).filter(V).map(e=>({value:V(e),label:e.name||this._name(e.schedule)}))]}}}))]}_planToForm(e){const t={name:e?.name||""};return this._groups.forEach((n,a)=>{t[`g${a}`]=V(R(n,e?.groups?.find(e=>e.schedule===n.schedule)))}),t}_planFromForm(e,t){const n=[];return this._groups.forEach((e,a)=>{const o=t[`g${a}`];if(!o||!e.schedule)return;const l=(e.presets||[]).find(e=>V(e)===o);n.push(l?N(e.schedule,l):{schedule:e.schedule,source:o})}),Oa({...e,name:t.name,groups:n})}_renderExtra(){this._loadWeeks();const e=this._groups,n=this._config.plans||[];return t`
      <div class="ws-block">
        <materia-item-list-editor
          .hass=${this.hass}
          .items=${e}
          .schema=${e=>{return t=G(this.hass),n=Ta(e).some(e=>String(e?.entity||"").startsWith("climate.roommind_")),La(`g${t}${n}`,()=>[{name:"name",label:"ed_ws_group_name",selector:{text:{}}},{name:"entities",label:"ed_ws_entities",required:!0,selector:{entity:{multiple:!0,domain:["climate","humidifier","light","switch","input_boolean","fan","number","input_number","select","input_select","button","input_button","scene","script"]}}},{name:"icon",label:"ed_ws_icon",selector:{icon:{}}},{name:"schedule",label:"ed_ws_schedule",helper:"ed_ws_schedule_help",required:!0,selector:{entity:{domain:"schedule"}}},...t?[{name:"run_by",label:"ed_ws_run_by",helper:"ed_ws_run_by_help",required:!0,selector:{select:{mode:"dropdown",options:[{value:"scheduler",label:"ed_ws_run_scheduler"},{value:"other",label:"ed_ws_run_other"}]}}}]:[],{name:"mode",label:"ed_ws_colour",helper:"ed_ws_colour_help",selector:{select:{mode:"dropdown",options:[{value:"",label:"ed_ws_colour_auto"},{value:"heat",label:"ed_ws_colour_heat"},{value:"cool",label:"ed_ws_colour_cool"},{value:"auto",label:"ed_ws_colour_green"},{value:"light",label:"ed_ws_colour_light"},{value:"neutral",label:"ed_ws_colour_neutral"}]}}},...n?[{name:"eco_temperature",label:"ed_ws_eco",helper:"ed_ws_eco_help",selector:{number:{min:5,max:35,step:.5,mode:"box"}}}]:[]]);var t,n}}
          .itemLabel=${e=>e?.name||this._name(e?.schedule)||a("ed_ws_group",this.hass)}
          .toForm=${e=>({mode:"",...e,entities:Ta(e).map(K).filter(Boolean),run_by:q(e,Ta(e))})}
          .fromForm=${(e,{entities:t,...n})=>{const{backend:a,roommind_area:o,...l}=Oa({...e,...n});l.run_by===q(e,Ta(e))?l.run_by=e.run_by:l.run_by===q({},Ta(e))&&delete l.run_by,l.run_by||delete l.run_by;const i=U(Ta(e),t);return i!==e.members&&(l.members=i,delete l.climate),l}}
          .newItem=${()=>({name:"",members:[]})}
          .itemExtra=${(e,n)=>t`
            <div class="ws-nested">${this._members(e,n)}</div>
            <div class="ws-nested">${this._presets(e,n)}</div>`}
          addLabel="ed_ws_groups"
          @value-changed=${e=>{e.stopPropagation(),this._setGroups(e.detail.value||[])}}
        ></materia-item-list-editor>
      </div>
      <div class="ws-block">
        <materia-item-list-editor
          .hass=${this.hass}
          .items=${n}
          .schema=${()=>this._planSchema()}
          .itemLabel=${e=>e?.name||a("ed_ws_plan",this.hass)}
          .toForm=${e=>this._planToForm(e)}
          .fromForm=${(e,t)=>this._planFromForm(e,t)}
          .newItem=${()=>({name:"",groups:[]})}
          addLabel="ed_ws_plans"
          @value-changed=${e=>{e.stopPropagation();const t=e.detail.value||[],n={...this._config,plans:t};t.length||delete n.plans,this._commit(n)}}
        ></materia-item-list-editor>
        <p class="ws-help">${a("ed_ws_plans_help",this.hass)}</p>
      </div>
      <style>
        .ws-block { margin-top: 16px; }
        .ws-nested { margin-top: 16px; padding-top: 8px; border-top: 1px solid var(--divider-color, rgba(0,0,0,.12)); }
        .ws-help { margin: 8px 4px 0; font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }
      </style>`}}for(const e of["materia-weekly-scheduler-editor","materia-climate-scheduler-editor"])customElements.get(e)||customElements.define(e,class extends Fa{});customElements.define("materia-time-input-editor",class extends xt{_formData(){return{step:60,clearable:!0,...this._config}}get _sections(){return[{title:"e_time",icon:"mdi:clock-outline",fields:[{name:"entity",required:!0,selector:{entity:{domain:"input_datetime"}}},{name:"name",label:"e_label",selector:{text:{}}},{name:"step",label:"e_step_in_second",selector:{number:{min:60,max:3600,step:60,mode:"box"}}},{name:"short_date",label:"ed_time_short_date",selector:{boolean:{}}},{name:"clearable",label:"ed_time_clearable",selector:{boolean:{}}}]}]}});class Ba extends xt{static properties={_expanded:{state:!0}};static styles=[xt.styles,i`
      .options-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 16px;
        font-weight: 600;
        font-size: 14px;
      }
      .option-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .option-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .option-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .option-header .glyph-note {
        flex: none;
        font-size: 11px;
        opacity: 0.6;
      }
      .option-body {
        padding: 12px;
      }
      .drag-handle {
        cursor: grab;
        --mdc-icon-size: 18px;
        opacity: 0.5;
      }
    `];setConfig(e){super.setConfig(e),this._expanded??=null}_formData(){return{variant:"hero",burst:!0,alert_tints_hero:!0,...this._config}}_sectionsSignature(){return this._config?.variant||""}get _sections(){return[{title:"e_setup",icon:"mdi:tune",fields:[{name:"entity",required:!0,selector:{entity:{domain:["select","input_select"]}}},{name:"name",label:"e_eyebro_above_option",selector:{text:{}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"variant",label:"e_emphasis",helper:"e_hero_filled_statem",selector:{select:{mode:"dropdown",options:[{value:"hero",label:"e_hero_filled_owns"},{value:"sidekick",label:"e_sideki_quiet_peer2"}]}}},..."sidekick"===this._config?.variant?[]:[{name:"burst",label:"e_show_decora_shape",selector:{boolean:{}}}],{name:"color",label:"e_block_backgr",color:!0,selector:{text:{}}},{name:"color_on",label:"e_block_text",color:!0,selector:{text:{}}}]},{title:"e_alerts",icon:"mdi:alert-circle-outline",expanded:!1,fields:[{name:"alerts",render:e=>Vt(this,e??this._config?.alert)},{name:"alert_tints_hero",label:"e_alert_recolo_whole",selector:{boolean:{}}}]},{title:"e_disabled",icon:"mdi:cancel",expanded:!1,fields:[yt]}]}get _optionSchema(){return[{name:"label",label:"e_name_big_title",selector:{text:{}}},{name:"short",label:"e_pill_label_defaul",selector:{text:{}}},{name:"value",label:"e_select_option_value",selector:{text:{}}},{name:"secondary",label:"e_one_line_conseq",selector:{text:{}}},{name:"icon",label:"e_icon_shown_when",selector:{icon:{}}},{name:"tap_action",label:"e_action_overri_select",selector:{ui_action:{}}}]}_renderExtra(){return t`
      <div class="options-header">
        <span>${a("e_options",this.hass)}</span>
        <ha-icon-button @click=${this._addOption}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>

      ${oe((e,t)=>this._moveOption(e,t),(this._config.options||[]).map((e,n)=>t`
            <div class="option-card">
              <div class="option-header">
                <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
                <span>${e.label||e.value||a("e_option_n",this.hass,{n:n+1})}</span>
                ${e.glyph?t`<span class="glyph-note">${a("e_route_glyph_yaml",this.hass)}</span>`:""}
                <ha-icon-button @click=${()=>this._toggleExpand(n)}>
                  <ha-icon icon=${this._expanded===n?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
                </ha-icon-button>
                <ha-icon-button @click=${()=>this._removeOption(n)}>
                  <ha-icon icon="mdi:delete"></ha-icon>
                </ha-icon-button>
              </div>
              ${this._expanded===n?t`
                    <div class="option-body">
                      <materia-form
                        .hass=${this.hass}
                        .data=${e}
                        .schema=${d(this._optionSchema,this.hass)}
                        .computeLabel=${ne}
                        .computeHelper=${ae}
                        @value-changed=${e=>this._updateOptionForm(n,e.detail.value)}
                      ></materia-form>
                    </div>
                  `:""}
            </div>
          `))}
    `}_toggleExpand(e){this._expanded=this._expanded===e?null:e}_addOption(){const e=[...this._config.options||[],{label:"",value:""}];this._expanded=e.length-1,this._commit({...this._config,options:e})}_removeOption(e){const t=[...this._config.options||[]];t.splice(e,1),this._expanded===e&&(this._expanded=null),this._commit({...this._config,options:t})}_moveOption(e,t){const n=[...this._config.options||[]],[a]=n.splice(e,1);n.splice(t,0,a),this._expanded===e&&(this._expanded=t),this._commit({...this._config,options:n})}_updateOptionForm(e,t){const n=[...this._config.options||[]];n[e]={...n[e],...t},this._commit({...this._config,options:n})}}customElements.define("materia-select-hero-editor",Ba);customElements.define("materia-heading-editor",class extends xt{_formData(){return{heading_style:"title",...this._config}}get _sections(){return[{title:"e_heading",icon:"mdi:format-title",fields:[{name:"heading",required:!0,selector:{text:{}}},{name:"heading_style",label:"e_style",selector:{select:{mode:"dropdown",options:[{value:"title",label:"e_title"},{value:"subtitle",label:"e_subtitle"}]}}},{name:"icon",selector:{icon:{}}},{name:"secondary",label:"e_right_aligne_meta",template:!0,selector:{text:{}}},{name:"tap_action",selector:{ui_action:{default_action:"none"}}}]}]}});customElements.define("materia-spacer-editor",class extends xt{_formData(){return{height:J,...this._config}}get _sections(){return[{title:"e_spacer",icon:"mdi:arrow-expand-vertical",fields:[{name:"height",label:"e_spacer_height",helper:"e_spacer_height_help",selector:{number:{min:0,max:200,step:1,mode:"slider",unit_of_measurement:"px"}}}]}]}});customElements.define("materia-doorbell-editor",class extends xt{_formData(){return{open_gesture:"slide",...this._config}}get _sections(){return[{title:"db_eyebrow",icon:"mdi:doorbell",fields:[{name:"entity",label:"e_doorbe_entity",helper:"e_on_ringin_countd",selector:{entity:{domain:["input_boolean","binary_sensor","switch"]}}},{name:"timeout",label:"e_popup_timeou_second",helper:"e_match_popup_timeou",default:30,selector:{number:{min:5,max:300,mode:"box"}}},{name:"ring_seconds",label:"e_ring_length_second",helper:"e_how_long_chime",selector:{number:{min:1,max:300,mode:"box"}}},{name:"name",label:"e_eyebro_while_ringin",selector:{text:{}}},{name:"place",label:"e_where_ring_from",selector:{text:{}}},{name:"demo",label:"e_previe_phase_demo",helper:"e_forces_card_s",selector:{select:{mode:"dropdown",options:[{value:"ringing",label:"e_ringing"},{value:"buzzing",label:"db_buzz_busy"},{value:"buzzed",label:"db_buzz_done"},{value:"opened",label:"e_opened"},{value:"lapsed",label:"e_lapsed"}]}}}]},{title:"e_buzz_panel",icon:"mdi:bullhorn",fields:[{name:"buzz_action",label:"e_tap_buzz_action",helper:"e_street_door_buzzer",selector:{ui_action:{default_action:"none"}}},{name:"buzz_entity",label:"e_buzzin_indica",helper:"e_on_buzzin_usuall",selector:{entity:{}}},{name:"buzz_title",label:"e_panel_title_defaul",selector:{text:{}}},{name:"buzz_sub",label:"e_panel_sub_line",helper:"e_defaul_street_door",selector:{text:{}}}]},{title:"e_open_panel",icon:"mdi:lock-open-variant-outline",fields:[{name:"lock",label:"e_lock",helper:"e_gestur_unlock_leave",selector:{entity:{domain:"lock"}}},{name:"open_gesture",label:"e_open_gestur",selector:{select:{mode:"dropdown",options:[{value:"slide",label:"e_slide"},{value:"hold",label:"e_hold"}]}}},{name:"open_action",label:"e_open_action_replac",helper:"e_for_let_them",selector:{ui_action:{default_action:"none"}}},{name:"open_title",label:"e_panel_title_defaul2",selector:{text:{}}},{name:"open_sub",label:"e_panel_sub_line",helper:"e_defaul_unlock_front",selector:{text:{}}}]},{title:"e_bottom_row",icon:"mdi:dots-horizontal",fields:[{name:"ignore_action",label:"db_ignore",helper:"e_empty_hides_button",selector:{ui_action:{default_action:"none"}}},{name:"replay_action",label:"db_replay",helper:"e_empty_hides_button2",selector:{ui_action:{default_action:"none"}}},{name:"mute_entity",label:"e_mute_toggle_entity",helper:"e_input_boolea_silenc",selector:{entity:{domain:"input_boolean"}}}]}]}});class Da extends xt{static properties={_expanded:{state:!0}};static styles=[xt.styles,i`
      .options-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 16px;
        font-weight: 600;
        font-size: 14px;
      }
      .option-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .option-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .option-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .option-body {
        padding: 8px 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .option-body materia-form {
        display: block;
        width: 100%;
      }
    `];setConfig(e){super.setConfig(e),this._expanded??=null}updated(e){super.updated?.(e),e.has("_expanded")&&Q("items"===this._expanded?.key?this._expanded.i:null)}disconnectedCallback(){super.disconnectedCallback(),Q(null)}_formData(){return{vertical:!0,...this._config}}get _sections(){return[{title:"e_tabs",icon:"mdi:tab",fields:[{name:"entity",label:"e_entity_holdin_select3",helper:"e_leave_empty_for",selector:{entity:{domain:["input_select","select","input_text"]}}},{name:"attribute",label:"e_attrib_instea_state",selector:{text:{}}},{name:"vertical",label:"e_vertic_rail_off",selector:{boolean:{}}},{name:"variant",label:"e_tabs_variant",selector:{select:{mode:"dropdown",options:[{value:"connected",label:"e_tabs_connected"},{value:"secondary",label:"e_tabs_secondary"}]}}},{name:"fill",label:"e_tabs_fill",selector:{boolean:{}}},{name:"selected",label:"e_tabs_selected",helper:"e_tabs_selected_help",template:!0,selector:{text:{}}},{name:"preset",label:"e_tabs_preset",selector:{select:{mode:"dropdown",options:[{value:"secondary",label:"e_tabs_preset_secondary"},{value:"primary",label:"e_tabs_preset_primary"}]}}}]},{title:"e_disabled",icon:"mdi:cancel",expanded:!1,fields:[yt]}]}get _itemSchema(){return[{name:"label",selector:{text:{}}},{name:"value",label:"e_value_entity_state",selector:{text:{}}},{name:"icon",selector:{icon:{}}},{name:"count",label:"e_tabs_count",selector:{template:{}}},{name:"max_height",label:"e_tab_max_height",helper:"e_tab_max_height_help",selector:{text:{}}},{name:"tap_action",label:"e_action_overri_select2",selector:{ui_action:{default_action:"none"}}}]}get _buttonSchema(){return[{name:"name",label:"e_name",selector:{text:{}}},{name:"icon",selector:{icon:{}}},{name:"active",label:"e_active_templa_overri",selector:{template:{}}},{name:"disabled_when",label:"e_disabl_when",selector:{condition:{}}},{name:"tap_action",label:"sched_action",selector:{ui_action:{default_action:"none"}}}]}_itemCards(e){return Array.isArray(e?.cards)?e.cards:e?.card?[e.card]:[]}_renderExtra(){const e=!1===this._config.vertical||"secondary"===this._config.variant;return t`
      ${this._renderList("items","e_tabs","e_tab_n",(e,t)=>this._renderItemBody(e,t))}
      ${e?this._renderList("buttons","e_tabs_buttons","e_button_n",(e,n)=>t`
            <div class="option-body">${this._renderForm("buttons",this._buttonSchema,e,n)}</div>
          `):""}
    `}_renderList(e,n,o,l){const i=this._config[e]||[],s=t=>this._expanded?.key===e&&this._expanded.i===t;return t`
      <div class="options-header">
        <span>${a(n,this.hass)}</span>
        <ha-icon-button @click=${()=>this._addItem(e)}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>

      ${oe((t,n)=>this._moveItem(e,t,n),i.map((n,r)=>t`
            <div class="option-card">
              <div class="option-header">
                <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
                <span>${n.label||n.name||n.value||a(o,this.hass,{n:r+1})}</span>
                <ha-icon-button @click=${()=>this._expanded=s(r)?null:{key:e,i:r}}>
                  <ha-icon icon=${s(r)?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
                </ha-icon-button>
                <ha-icon-button .disabled=${"items"===e&&i.length<2} @click=${()=>this._removeItem(e,r)}>
                  <ha-icon icon="mdi:delete"></ha-icon>
                </ha-icon-button>
              </div>
              ${s(r)?l(n,r):""}
            </div>
          `))}
    `}_renderForm(e,n,a,o){return t`
      <materia-form
        .hass=${this.hass}
        .data=${a}
        .schema=${d(n,this.hass)}
        .computeLabel=${ne}
        .computeHelper=${ae}
        @value-changed=${t=>this._updateItem(e,o,t.detail.value)}
      ></materia-form>
    `}_renderItemBody(e,n){const a=this._itemCards(e);return t`
      <div class="option-body">
        ${this._renderForm("items",this._itemSchema,{...e,max_height:[e.max_height??""].flat().join(", ")},n)}

        <materia-card-list-editor
          .hass=${this.hass}
          .lovelace=${this.lovelace}
          .cards=${a}
          .label=${"e_tab_cards"}
          .addButton=${a.length>0}
          @value-changed=${e=>{e.stopPropagation(),this._writeCards(n,e.detail.value)}}
        ></materia-card-list-editor>
      </div>
    `}_writeCards(e,t){const n=[...this._config.items||[]],a={...n[e],cards:t};delete a.card,n[e]=a,this._commit({...this._config,items:n})}_addItem(e){const t="items"===e?{label:"",value:"",icon:""}:{name:"",icon:""},n=[...this._config[e]||[],t];this._expanded={key:e,i:n.length-1},this._commit({...this._config,[e]:n})}_removeItem(e,t){const n=[...this._config[e]||[]];"items"===e&&n.length<2||(n.splice(t,1),this._expanded?.key===e&&(this._expanded=null),this._commit({...this._config,[e]:n}))}_moveItem(e,t,n){const a=[...this._config[e]||[]],[o]=a.splice(t,1);a.splice(n,0,o),this._expanded?.key===e&&(this._expanded=this._expanded.i===t?{key:e,i:n}:null),this._commit({...this._config,[e]:a})}_updateItem(e,t,n){const a=[...this._config[e]||[]];a[t]={...a[t],...n},a[t].max_height||delete a[t].max_height,this._commit({...this._config,[e]:a})}}customElements.define("materia-tabs-editor",Da);class Pa extends xt{static styles=[xt.styles,i`
      materia-card-list-editor {
        margin-top: 8px;
      }
    `];_formData(){return{collapsible:!0,expanded:!1,show_switch:!0,flat:!1,size:"default",...this._config}}_sectionsSignature(){return this._config?.entity?"entity":"no-entity"}get _sections(){const e=!!this._config?.entity;return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",label:"e_entity_option",helper:"e_with_entity_header",selector:{entity:{}}},{name:"name",label:e?"e_name_tpl_default":"e_name_tpl",required:!e,template:!0,selector:{text:{}}},{name:"icon",template:!0,selector:{icon:{}},context:{icon_entity:"entity"}},{name:"secondary",label:"e_second_text_templa",template:!0,selector:{text:{}}},{name:"progress",label:"ed_expander_progress",template:!0,selector:{entity:{filter:{domain:["sensor","number","input_number"]}}}}]},{title:"e_behaviour",icon:"mdi:arrow-expand-vertical",fields:[{name:"expanded",label:"e_open_by_defaul",selector:{boolean:{}}},{name:"collapsible",label:"ed_expander_collapsible",selector:{boolean:{}}},{name:"show_switch",label:"e_show_switch_in",helper:"e_only_applie_when",selector:{boolean:{}}},{name:"flat",label:"e_flat_no_card",selector:{boolean:{}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"size",selector:{select:{mode:"dropdown",options:[{value:"default",label:"e_default"},{value:"large",label:"e_large"}]}}},{name:"color",label:"e_row_color_escala",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_text_icon_color",color:!0,template:!0,selector:{text:{}}},{name:"progress_color",label:"ed_expander_progress_color",color:!0,template:!0,selector:{text:{}}},{name:"switch_color",label:"e_switch_track_color",color:!0,template:!0,selector:{text:{}}},{name:"switch_color_on",label:"e_switch_thumb_color",color:!0,template:!0,selector:{text:{}}}]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",label:"e_switch_action_overri",selector:{ui_action:{default_action:"toggle"}}}]},{title:"e_disabled",icon:"mdi:cancel",expanded:!1,fields:[yt]}]}_cards(){return Array.isArray(this._config?.cards)?this._config.cards:[]}get _cardsTitle(){return"e_behind_chevron"}get _cardsHint(){return"e_behind_chevron_hint"}_renderExtra(){return t`<materia-card-list-editor
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      .cards=${this._cards()}
      .label=${this._cardsTitle}
      .hint=${this._cardsHint}
      @value-changed=${e=>{e.stopPropagation(),this._commit({...this._config,cards:e.detail.value})}}
    ></materia-card-list-editor>`}}customElements.define("materia-expander-editor",Pa);function Ma(e){const{code:t,...n}=e||{};return n}customElements.define("materia-level-editor",class extends xt{_formData(){return{variant:"filled",slider_size:"xs",...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{}}},{name:"label",label:"e_label",template:!0,selector:{text:{}}},{name:"attribute",label:"e_attrib_holdin_level",helper:"e_defaul_per_domain",selector:{text:{}}},{name:"icon",label:"e_leadin_icon",template:!0,selector:{icon:{}}},{name:"control_entity",label:"e_traili_contro_entity",helper:"e_adds_aligne_circul",selector:{entity:{}}},{name:"control_icon",label:"e_traili_contro_icon",selector:{icon:{}}},{name:"control_label",label:"e_traili_contro_access",selector:{text:{}}},{name:"control_action",label:"e_traili_contro_action",selector:{ui_action:{default_action:"toggle"}}}]},{title:"e_range",icon:"mdi:ruler",secondary:"e_left_empty_these",expanded:!1,fields:[{name:"min",label:"e_minimu_entity_units",selector:{number:{mode:"box",step:"any"}}},{name:"max",label:"e_maximu_entity_units",selector:{number:{mode:"box",step:"any"}}},{name:"max_entity",label:"e_maximu_from_helper",helper:"e_option_number_input",selector:{entity:{domain:["number","input_number","sensor"]}}},{name:"max_entity_factor",label:"e_maximu_helper_scale",helper:"e_for_exampl_0",selector:{number:{mode:"box",step:"any"}}},{name:"step",label:"e_step_entity_units",selector:{number:{mode:"box",step:"any"}}},{name:"unit",label:"e_unit_shown_after",helper:"e_defaul_entity_s",selector:{text:{}}}]},{title:"e_appearance",icon:"mdi:palette-outline",expanded:!1,fields:[{name:"variant",label:"e_container",selector:{select:{mode:"dropdown",options:[{value:"filled",label:"e_filled_card"},{value:"flat",label:"e_flat_no_backgr"}]}}},{name:"slider_size",label:"e_slider_size",selector:{select:{mode:"dropdown",options:[{value:"xs",label:"XS · 16 dp"},{value:"s",label:"S · 24 dp"},{value:"m",label:"M · 40 dp"}]}}},{name:"color",label:"e_tile_backgr",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_conten_color_on",color:!0,template:!0,selector:{text:{}}},{name:"slider_color",label:"e_active_track_handle",color:!0,template:!0,selector:{text:{}}},{name:"slider_track_color",label:"e_inacti_track",color:!0,template:!0,selector:{text:{}}},{name:"hide_stops",label:"e_hide_stop_indica",helper:"e_small_m3_dots",selector:{boolean:{}}}]},{title:"e_advanced",icon:"mdi:tune",expanded:!1,fields:[{name:"service",label:"e_overri_servic_domain",selector:{text:{}}},{name:"service_key",label:"e_overri_servic_data",selector:{text:{}}}]},{title:"e_disabled",icon:"mdi:cancel",expanded:!1,fields:[yt]}]}});const Ia=[{value:"home",label:"al_mode_home"},{value:"away",label:"al_mode_away"},{value:"night",label:"al_mode_night"},{value:"vacation",label:"al_mode_vacation"},{value:"custom",label:"e_custom_bypass"}];class Wa extends xt{static properties={_expanded:{state:!0}};static styles=[xt.styles,i`
      .options-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 16px;
        font-weight: 600;
        font-size: 14px;
      }
      .options-note {
        font-size: 12px;
        opacity: 0.65;
        padding: 0 4px 4px;
      }
      .option-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .option-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .option-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .option-body {
        padding: 8px 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .option-body ha-form {
        display: block;
        width: 100%;
      }
      .security-note {
        display: flex;
        gap: 12px;
        margin: 0 0 12px;
        padding: 14px 16px;
        border-radius: 16px;
        background: var(--warning-color, var(--md-sys-color-tertiary-container));
        color: var(--md-sys-color-on-tertiary-container, var(--primary-text-color));
        line-height: 1.4;
      }
      .security-note ha-icon { flex: 0 0 auto; margin-top: 2px; }
      .security-note strong { display: block; margin-bottom: 2px; }
    `];setConfig(e){this._legacyCodeConfigured=function(e){return Object.prototype.hasOwnProperty.call(e||{},"code")}(e),super.setConfig(Ma(e)),this._expanded??=null}render(){const e=this.hass?.states?.[this._config?.entity],n=!!e?.attributes?.code_arm_required;return t`
      ${this._legacyCodeConfigured||n?t`
        <div class="security-note" role="note">
          <ha-icon icon="mdi:shield-lock-outline"></ha-icon>
          <div>
            <strong>${a("al_code_security_title",this.hass)}</strong>
            ${a(this._legacyCodeConfigured?"al_code_legacy_notice":"al_code_native_notice",this.hass)}
          </div>
        </div>
      `:""}
      ${super.render()}
    `}_commit(e){this._legacyCodeConfigured=!1,super._commit(Ma(e))}_formData(){return{hero:!0,footnote:!0,direct_switch:!1,zones_start_expanded:!1,show_unavailable:!0,hold_ms:800,hint_ms:2e3,pending_timeout_ms:2e4,zone_pending_timeout_ms:1e4,zone_settle_ms:8e3,zone_flap_detect:!0,zone_flap_count:6,zone_flap_window_ms:6e4,allow_safety_bypass:!1,bypass_from_can_bypass:!0,bypass_from_can_bypass_when_not_ready:!1,...this._config}}_sectionsSignature(){const e=this.hass?.states[this._config?.entity];return[this._config?.entity||"",e?.attributes?.code_arm_required?"c":"",(this._config?.zones||[]).length,(this._config?.modes||[]).join(","),this._config?.zone_filter?"f":"",this._config?.bypass_action?"b":"",!1===this._config?.zone_flap_detect?"nf":"",this._config?.arming_duration_ms?"ad":""].join("|")}get _sections(){return[{title:"e_setup",icon:"mdi:tune",fields:[{name:"entity",label:"e_alarm_panel",selector:{entity:{domain:["alarm_control_panel"]}},required:!0},{name:"modes",label:"e_modes_offer_option",helper:"e_leave_empty_offer",selector:{select:{multiple:!0,mode:"list",options:Ia}}}]},{title:"e_gesture",icon:"mdi:gesture-tap-hold",fields:[{name:"hold_ms",label:"e_hold_for_ms",helper:"e_keep_above_500ms",selector:{number:{min:300,max:5e3,step:50,mode:"box"}}},{name:"direct_switch",label:"e_allow_switch_betwee",helper:"e_off_by_defaul",selector:{boolean:{}}},{name:"arming_duration_ms",label:"e_exit_delay_ms",helper:"e_how_long_panel",selector:{number:{min:1e3,max:6e5,step:1e3,mode:"box"}}},{name:"pending_duration_ms",label:"e_entry_delay_ms",helper:"e_same_for_countd",selector:{number:{min:1e3,max:6e5,step:1e3,mode:"box"}}},{name:"pending_timeout_ms",label:"e_give_up_waitin",helper:"e_how_long_card",selector:{number:{min:1e3,max:6e4,step:500,mode:"box"}}},{name:"hint_ms",label:"e_how_long_refusa",selector:{number:{min:500,max:8e3,step:100,mode:"box"}}}]},{title:"e_zones",icon:"mdi:door-closed-lock",expanded:!1,fields:[{name:"zone_filter",label:"e_find_zones_automa",helper:"e_entity_id_prefix",selector:{text:{}}},{name:"zone_pattern",label:"e_zone_number_patter",helper:"e_how_read_panel",selector:{text:{}}},{name:"zone_pending_timeout_ms",label:"e_alarm_zone_wait",selector:{number:{min:1e3,max:6e4,step:500,mode:"box",unit_of_measurement:"ms"}}},{name:"zone_settle_ms",label:"e_settle_before_zone",helper:"e_going_not_ready",selector:{number:{min:0,max:6e4,step:500,mode:"box"}}},{name:"zone_flap_detect",label:"e_treat_zones_flap",helper:"e_last_resort_fallba",selector:{boolean:{}}},{name:"zone_flap_count",label:"e_change_before_zone",selector:{number:{min:2,max:50,step:1,mode:"box"}}},{name:"zone_flap_window_ms",label:"e_window_those_change",selector:{number:{min:1e3,max:6e5,step:1e3,mode:"box"}}},{name:"bypass_from_can_bypass",label:"e_read_can_bypass",helper:"e_on_by_defaul",selector:{boolean:{}}},{name:"bypass_from_can_bypass_when_not_ready",label:"e_trust_can_bypass",helper:"e_off_by_defaul2",selector:{boolean:{}}},{name:"allow_safety_bypass",label:"e_allow_bypass_smoke",helper:"e_off_by_defaul3",selector:{boolean:{}}},{name:"bypass_action",label:"e_bypass_action",helper:"e_fired_by_bypass",selector:{ui_action:{default_action:"none"}}},{name:"unbypass_action",label:"e_un_bypass_action",helper:"e_fired_by_tappin",selector:{ui_action:{default_action:"none"}}}]},{title:"e_layout",icon:"mdi:view-agenda-outline",fields:[{name:"hero",label:"e_show_shape_state",selector:{boolean:{}}},{name:"footnote",label:"e_show_explan_line",selector:{boolean:{}}},{name:"zones_start_expanded",label:"e_start_with_ready",selector:{boolean:{}}},{name:"show_unavailable",label:"e_list_zones_panel",selector:{boolean:{}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"armed_color",label:"e_accent_while_armed",helper:"e_worn_by_shape",color:!0,selector:{text:{}}},{name:"armed_color_on",label:"e_ink_on_accent",color:!0,selector:{text:{}}},{name:"background",label:"e_card_backgr",color:!0,selector:{text:{}}},{name:"background_on",label:"e_card_text",color:!0,selector:{text:{}}},{name:"disarmed_icon",label:"e_shape_glyph_while",selector:{icon:{}}},{name:"triggered_icon",label:"e_shape_glyph_while2",selector:{icon:{}}}]},{title:"e_mode_labels_icons",icon:"mdi:text-short",expanded:!1,fields:Ia.flatMap(e=>[{name:`label_${e.value}`,label:`${a(e.label,this.hass)} — ${a("e_label",this.hass)}`,selector:{text:{}}},{name:`icon_${e.value}`,label:`${a(e.label,this.hass)} — ${a("e_icon",this.hass)}`,selector:{icon:{}}}])},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",label:"e_tappin_shape",selector:{ui_action:{default_action:"more-info"}}}]},{title:"e_disabled",icon:"mdi:cancel",expanded:!1,fields:[yt]}]}get _zoneSchema(){return[{name:"entity",label:"e_zone_sensor",helper:"e_door_window_contac",selector:{entity:{domain:["binary_sensor","sensor","lock","cover","input_boolean","switch"]}}},{name:"name",label:"e_name_option_defaul",selector:{text:{}}},{name:"icon",label:"e_icon_option",selector:{icon:{}}},{name:"safety",label:"e_24_hour_zone",helper:"e_normal_detect_from",selector:{boolean:{}}},{name:"transient",label:"e_moveme_detect",helper:"e_overri_automa_guess",selector:{boolean:{}}}]}_zones(){return Array.isArray(this._config?.zones)?this._config.zones:[]}_commitZones(e){const t={...this._config};e.length?t.zones=e:delete t.zones,this._commit(t)}_addZone(){const e=[...this._zones(),{entity:""}];this._expanded=e.length-1,this._commitZones(e)}_removeZone(e){const t=[...this._zones()];t.splice(e,1),this._expanded===e&&(this._expanded=null),this._commitZones(t)}_moveZone(e,t){const n=[...this._zones()],[a]=n.splice(e,1);n.splice(t,0,a),this._expanded===e&&(this._expanded=t),this._commitZones(n)}_updateZone(e,t){const n=[...this._zones()];n[e]={...n[e],...t},this._commitZones(n)}_toggleExpand(e){this._expanded=this._expanded===e?null:e}_zoneTitle(e,t){if(e.name)return e.name;const n=e.entity?this.hass?.states[e.entity]:null;return n?.attributes?.friendly_name||e.entity||a("e_zone_n",this.hass,{n:t+1})}_renderExtra(){const e=this._zones();return t`
      <div class="options-header">
        <span>${a("e_zones",this.hass)}</span>
        <ha-icon-button @click=${this._addZone}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>
      <div class="options-note">${a("e_zones_note",this.hass)}</div>

      ${oe((e,t)=>this._moveZone(e,t),e.map((e,n)=>t`
            <div class="option-card">
              <div class="option-header">
                <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
                <span>${this._zoneTitle(e,n)}</span>
                <ha-icon-button @click=${()=>this._toggleExpand(n)}>
                  <ha-icon icon=${this._expanded===n?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
                </ha-icon-button>
                <ha-icon-button @click=${()=>this._removeZone(n)}>
                  <ha-icon icon="mdi:delete"></ha-icon>
                </ha-icon-button>
              </div>
              ${this._expanded===n?t`
                    <div class="option-body">
                      <ha-form
                        .hass=${this.hass}
                        .data=${e}
                        .schema=${d(this._zoneSchema,this.hass)}
                        .computeLabel=${ne}
                        .computeHelper=${ae}
                        @value-changed=${e=>this._updateZone(n,e.detail.value)}
                      ></ha-form>
                    </div>
                  `:""}
            </div>
          `))}
    `}}customElements.define("materia-alarm-editor",Wa);customElements.define("materia-confirm-editor",class extends xt{_formData(){return{gesture:"hold",require_gesture:"activate",hold_ms:800,threshold:.55,pending_timeout_ms:1e4,caption_warn:!0,...this._config}}_sectionsSignature(){return[this._config?.entity?"e":"",this._config?.gesture||"hold",this._config?.require_gesture||"activate",this._config?.action?"a":""].join("|")}get _sections(){const e="slide"!==(this._config?.gesture??"hold"),t=!!this._config?.entity;return[{title:"e_setup",icon:"mdi:tune",fields:[{name:"entity",label:"e_entity_reflec_drive",helper:"e_with_entity_no",selector:{entity:{}}},...t?[{name:"active_state",label:"e_state_counts_as",helper:"e_defaul_usual_on",selector:{text:{}}}]:[],{name:"action",label:"e_action_when_commit",helper:"e_fired_when_gestur",selector:{ui_action:{default_action:"none"}}},{name:"deactivate_action",label:"e_action_when_switch",helper:"e_fired_by_active",selector:{ui_action:{default_action:"none"}}}]},{title:"e_gesture",icon:"mdi:gesture-tap-hold",fields:[{name:"gesture",label:"e_commit_gestur",selector:{select:{mode:"dropdown",options:[{value:"hold",label:"e_press_hold"},{value:"slide",label:"e_slide_across"}]}}},{name:"require_gesture",label:"e_which_direct_needs",helper:"e_turnin_on_only",selector:{select:{mode:"dropdown",options:[{value:"activate",label:"e_only_turnin_on"},{value:"both",label:"e_both_direct"}]}}},...e?[{name:"hold_ms",label:"e_hold_for_ms",helper:"e_keep_above_500ms",selector:{number:{min:300,max:5e3,step:50,mode:"box"}}}]:[{name:"threshold",label:"e_fracti_track_cross",selector:{number:{min:.2,max:1,step:.05,mode:"box"}}}],...t?[{name:"pending_timeout_ms",label:"e_give_up_waitin2",selector:{number:{min:1e3,max:6e4,step:500,mode:"box"}}}]:[]]},{title:"e_words",icon:"mdi:text-short",fields:[{name:"eyebrow",label:"e_eyebro_option",template:!0,selector:{text:{}}},{name:"label",label:"e_gestur_label",helper:"e_instru_across_track",template:!0,selector:{text:{}}},{name:"caption",label:"e_warnin_conseq_line",helper:"e_point_card_shown",template:!0,selector:{text:{}}},{name:"caption_warn",label:"e_colour_warnin_line",selector:{boolean:{}}},{name:"active_label",label:"e_label_while_active",template:!0,selector:{text:{}}},{name:"active_caption",label:"e_captio_while_active",helper:"e_falls_back_warnin",template:!0,selector:{text:{}}},..."both"===this._config?.require_gesture?[]:[{name:"deactivate_hint",label:"e_active_face_hint",selector:{text:{}}}],...t?[{name:"busy_label",label:"e_while_waitin_defaul",selector:{text:{}}}]:[]]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"active_color",label:"e_backgr_while_active",color:!0,selector:{text:{}}},{name:"active_color_on",label:"e_text_while_active",color:!0,selector:{text:{}}},{name:"track_color",label:"e_gestur_track",color:!0,selector:{text:{}}},{name:"track_color_on",label:"e_text_on_track",color:!0,selector:{text:{}}},...e?[]:[{name:"handle_color",label:"e_slide_handle",color:!0,selector:{text:{}}},{name:"handle_color_on",label:"e_handle_glyph",color:!0,selector:{text:{}}}],{name:"active_icon",label:"e_icon_while_active",selector:{icon:{}}},...e?[]:[{name:"gesture_icon",label:"e_icon_on_gestur",selector:{icon:{}}}]]},{title:"e_disabled",icon:"mdi:cancel",expanded:!1,fields:[yt]}]}});class Ha extends xt{static properties={_expanded:{state:!0}};static styles=[xt.styles,vn,i`
      .options-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 16px;
        font-weight: 600;
        font-size: 14px;
      }
      .options-header span {
        flex: 1;
      }
      .option-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .option-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .option-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .option-body {
        padding: 8px 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .option-body ha-form {
        display: block;
        width: 100%;
      }
    `];setConfig(e){super.setConfig(e),this._expanded??=null}_formData(){return{...this._config}}_sectionsSignature(){return[(this._config?.rows||[]).length,this._config?.status?"s":"",null!=this._config?.max?"m":"",this._config?.footnote?"f":""].join("|")}get _sections(){return[{title:"e_scale",icon:"mdi:ruler",fields:[{name:"max",template:!0,label:"e_full_scale_value",helper:"e_all_bars_share",selector:{number:{min:0,step:"any",mode:"box"}}},{name:"precision",label:"e_decima_places_option",helper:"e_leave_empty_choose",selector:{number:{min:0,max:4,step:1,mode:"box"}}},{name:"auto_unit",label:"e_auto_unit",helper:"e_auto_unit_hint",selector:{boolean:{}}}]},{title:"e_words",icon:"mdi:text-long",fields:[{name:"eyebrow",label:"e_block_label_option",helper:"e_sits_top_left",template:!0,selector:{text:{}}},{name:"meta",label:"e_freshn_note_option",helper:"e_top_right_quiete",template:!0,selector:{text:{}}},{name:"status",label:"e_status_line",helper:"e_senten_page_opened",template:!0,selector:{text:{}}},{name:"status_icon",label:"e_status_icon",template:!0,selector:{icon:{}}},{name:"status_color",label:"e_status_icon_colour",color:!0,template:!0,selector:{text:{}}},{name:"footnote",label:"e_footno_option",helper:"e_quiete_than_status",template:!0,selector:{text:{}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"ramp",render:()=>this._renderRamp()},{name:"background",label:"e_card_backgr",color:!0,selector:{text:{}}},{name:"background_on",label:"e_card_text",color:!0,selector:{text:{}}}]},{title:"e_disabled",icon:"mdi:cancel",expanded:!1,fields:[yt]}]}get _headingSchema(){return[{name:"heading",label:"e_heading",selector:{template:{}}}]}_isHeading(e){return!e.entity&&null!=e.heading}get _rowSchema(){return[{name:"entity",label:"e_entity",selector:{entity:{}}},{name:"attribute",label:"e_attrib_option",helper:"e_read_attrib_instea",selector:{attribute:{}},context:{filter_entity:"entity"}},{name:"label",label:"e_label_option_defaul",template:!0,selector:{text:{}}},{name:"unit",label:"e_unit_option_defaul",selector:{text:{}}}]}_rows(){return Array.isArray(this._config?.rows)?this._config.rows:[]}_commitRows(e){const t={...this._config};e.length?t.rows=e:delete t.rows,this._commit(t)}_addRow(e){const t=[...this._rows(),e];this._expanded=t.length-1,this._commitRows(t)}_removeRow(e){const t=[...this._rows()];t.splice(e,1),this._expanded===e&&(this._expanded=null),this._commitRows(t)}_moveRow(e,t){const n=[...this._rows()],[a]=n.splice(e,1);n.splice(t,0,a),this._expanded===e&&(this._expanded=t),this._commitRows(n)}_updateRow(e,t){const n=[...this._rows()];n[e]={...n[e],...t},this._commitRows(n)}_setRamp(e){const t={...this._config};e.length?t.ramp=e:(delete t.ramp,delete t.ramp_unit),this._commit(t)}_setRampUnit(e){const t={...this._config};"value"===e?t.ramp_unit=e:delete t.ramp_unit,this._commit(t)}_renderRamp(){const e="value"===this._config?.ramp_unit;return yn(this,{ramp:this._config?.ramp,commit:e=>this._setRamp(e),byValue:e,title:e?"e_ramp_by_value":"e_ramp",extra:t`<ha-selector
        .hass=${this.hass}
        .selector=${{select:{mode:"dropdown",options:[{value:"percent",label:a("e_ramp_unit_percent",this.hass)},{value:"value",label:a("e_ramp_unit_value",this.hass)}]}}}
        .label=${a("e_ramp_unit",this.hass)}
        .value=${e?"value":"percent"}
        @value-changed=${e=>{e.stopPropagation(),this._setRampUnit(e.detail.value)}}
      ></ha-selector>`})}_setRowColor(e,t){const n=[...this._rows()];n[e]={...n[e],color:t},t||delete n[e].color,this._commitRows(n)}_toggleExpand(e){this._expanded=this._expanded===e?null:e}_rowTitle(e,t){if(this._isHeading(e))return`${a("e_heading",this.hass)}: ${e.heading}`;if(e.label&&!String(e.label).includes("{{"))return e.label;const n=e.entity?this.hass?.states[e.entity]:null;return n?.attributes?.friendly_name||e.entity||a("e_row_n",this.hass,{n:t+1})}_renderExtra(){const e=this._rows();return t`
      <div class="options-header">
        <span>${a("e_bars",this.hass)}</span>
        <ha-icon-button
          .label=${a("e_bars_add_heading",this.hass)}
          @click=${()=>this._addRow({heading:a("e_heading",this.hass)})}
        >
          <ha-icon icon="mdi:format-title"></ha-icon>
        </ha-icon-button>
        <ha-icon-button .label=${a("e_bars_add_bar",this.hass)} @click=${()=>this._addRow({entity:""})}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>

      ${oe((e,t)=>this._moveRow(e,t),e.map((e,n)=>t`
            <div class="option-card">
              <div class="option-header">
                <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
                <span>${this._rowTitle(e,n)}</span>
                <ha-icon-button @click=${()=>this._toggleExpand(n)}>
                  <ha-icon icon=${this._expanded===n?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
                </ha-icon-button>
                <ha-icon-button @click=${()=>this._removeRow(n)}>
                  <ha-icon icon="mdi:delete"></ha-icon>
                </ha-icon-button>
              </div>
              ${this._expanded===n?t`
                    <div class="option-body">
                      <ha-form
                        .hass=${this.hass}
                        .data=${e}
                        .schema=${d(this._isHeading(e)?this._headingSchema:this._rowSchema,this.hass)}
                        .computeLabel=${ne}
                        .computeHelper=${ae}
                        @value-changed=${e=>this._updateRow(n,e.detail.value)}
                      ></ha-form>
                      ${this._isHeading(e)?"":t`<materia-color-picker
                            .hass=${this.hass}
                            .label=${a("e_bar_colour",this.hass)}
                            .value=${e.color||""}
                            @value-changed=${e=>{e.stopPropagation(),this._setRowColor(n,e.detail.value)}}
                          ></materia-color-picker>`}
                    </div>
                  `:""}
            </div>
          `))}
    `}}customElements.define("materia-bars-editor",Ha);const Va=[{name:"volume_steps",label:"e_ma_volume_steps",selector:{text:{}}},{name:"steps",label:"e_ma_steps",selector:{number:{min:1,max:1e3,mode:"box"}}},{name:"limit",label:"e_ma_limit",selector:{text:{}}},{name:"controls",label:"e_ma_controls",selector:{text:{}}},{name:"live",label:"e_live_stream",selector:{text:{}}},{name:"transition",label:"e_ma_transition",selector:{text:{}}},{name:"input",label:"e_ma_input",selector:{text:{}}}],Ra=e=>({title:"e_ma_title",icon:"mdi:tag-text-outline",expanded:!1,fields:[{name:"attributes",render:n=>t`<ha-form
      .hass=${e.hass}
      .data=${(e=>Object.fromEntries(Object.entries({...X,...e}).map(([e,t])=>[e,!1===t||null===t?"":t])))(n)}
      .schema=${d(Va,e.hass)}
      .computeLabel=${ne}
      .computeHelper=${ae}
      @value-changed=${t=>{t.stopPropagation(),e._setField("attributes",(e=>{const t={};for(const[n,a]of Object.entries(X)){const o=e[n];o!==a&&(""===o||null==o?"steps"!==n&&(t[n]=!1):t[n]=o)}return Object.keys(t).length?t:void 0})(t.detail.value))}}
    ></ha-form>`}]}),Na={text:{}},Ga={boolean:{}};class qa extends r{static properties={hass:{attribute:!1},lovelace:{attribute:!1},panels:{attribute:!1},_open:{state:!0},_badId:{state:!0}};static styles=i`
    :host {
      display: block;
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 16px;
      font-weight: 600;
      font-size: 14px;
    }
    .panel {
      border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
      border-radius: 12px;
      margin-top: 8px;
      overflow: hidden;
    }
    .panel-head {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 4px 4px 12px;
      background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
    }
    .panel-head span {
      flex: 1;
      font-size: 13px;
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .body {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 12px;
    }
    ha-selector {
      display: block;
      width: 100%;
    }
  `;_emit(e){this.panels=e,this.dispatchEvent(new CustomEvent("value-changed",{detail:{value:e},bubbles:!0,composed:!0}))}_patch(e,t,n){this._emit(function(e,t,n){return Be(Le(e).map(e=>e.id===t?{id:t,entry:n}:e))}(this.panels,e,Fe(t,n)))}_rename(e,t){t.stopPropagation();const n=De(this.panels,e,t.detail.value);n?(this._badId=null,n!==this.panels&&(this._open===e&&(this._open=Object.keys(n).find(e=>!(e in(this.panels??{})))),this._emit(n))):this._badId=e}_add(){const{id:e,panels:t}=Pe(this.panels);this._open=e,this._emit(t)}_iconButton(e,n,a){return t`<ha-icon-button .label=${n} @click=${a}><ha-icon icon=${e}></ha-icon></ha-icon-button>`}_on(e,t,n,a=e=>e){return o=>{o.stopPropagation(),this._patch(e,t,{[n]:a(o.detail.value)})}}_renderPanel({id:e,entry:n}){const o=this.hass,l=Oe(n),i=this._open===e;return t`<div class="panel">
      <div class="panel-head">
        <span>${l.heading?`${e} · ${l.heading}`:e}</span>
        ${this._iconButton(i?"mdi:chevron-up":"mdi:chevron-down",e,()=>this._open=i?null:e)}
        ${this._iconButton("mdi:delete",a("ed_remove_panel",o),()=>this._emit(function(e,t){return Be(Le(e).filter(e=>e.id!==t))}(this.panels,e)))}
      </div>
      ${i?t`<div class="body">
            <materia-draft-text
              .hass=${o}
              .label=${a("ed_panel_id",o)}
              .value=${e}
              .helper=${this._badId===e?a("ed_panel_id_taken",o):void 0}
              @value-changed=${t=>this._rename(e,t)}
            ></materia-draft-text>
            <ha-selector
              .hass=${o}
              .selector=${Na}
              .label=${a("ed_panel_heading",o)}
              .value=${l.heading}
              @value-changed=${this._on(e,n,"heading")}
            ></ha-selector>
            <ha-selector
              .hass=${o}
              .selector=${Ga}
              .label=${a("ed_panel_head",o)}
              .value=${l.head}
              @value-changed=${this._on(e,n,"head",e=>!1!==e)}
            ></ha-selector>
            ${l.head?t`<materia-card-list-editor
                  add-button
                  .hass=${o}
                  .lovelace=${this.lovelace}
                  .label=${a("ed_panel_actions",o)}
                  .cards=${l.actions}
                  @value-changed=${this._on(e,n,"actions")}
                ></materia-card-list-editor>`:s}
            <materia-card-list-editor
              add-button
              .hass=${o}
              .lovelace=${this.lovelace}
              .label=${a("ed_panel_cards",o)}
              .cards=${l.cards}
              @value-changed=${this._on(e,n,"cards")}
            ></materia-card-list-editor>
          </div>`:s}
    </div>`}render(){return this.hass?t`
      <div class="head">
        <span>${a("ed_panels",this.hass)}</span>
        ${this._iconButton("mdi:plus",a("ed_add_panel",this.hass),()=>this._add())}
      </div>
      ${Le(this.panels).map(e=>this._renderPanel(e))}
    `:s}}customElements.define("materia-panels-editor",qa);const Ka={name:"panel_timeout",label:"e_return_player_after",selector:{number:{min:0,max:60,step:1,mode:"slider",unit_of_measurement:"s"}}};customElements.define("materia-art-scope-editor",class extends Pa{_formData(){return{layout:"stack",gap:16,background:!0,panel_timeout:10,fill:!0,...this._config}}_sectionsSignature(){return this._config?.layout||"stack"}get _sections(){const e=this._config?.layout||"stack";return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",label:"e_player_colours",required:!0,selector:{entity:{domain:"media_player"}}},{name:"live",label:"e_scope_live",helper:"e_scope_live_help",selector:{template:{}}}]},{title:"e_layout",icon:"mdi:view-dashboard-outline",fields:[{name:"layout",selector:{select:{mode:"dropdown",options:[{value:"stack",label:"e_stack"},{value:"row",label:"e_row"},{value:"grid",label:"e_grid"},{value:"kiosk",label:"e_kiosk_cover_player"}]}}},..."grid"===e?[{name:"columns",label:"e_column_number_grid",selector:{text:{}}}]:[],{name:"gap",label:"e_gap_px",selector:{number:{min:0,max:64,mode:"box"}}},{name:"padding",label:"e_paddin_px",selector:{number:{min:0,max:64,mode:"box"}}},{name:"background",label:"e_draw_surfac",selector:{boolean:{}}}]},..."kiosk"===e?[{title:"e_kiosk_panel",icon:"mdi:dock-right",fields:[{name:"fill",label:"e_fill_screen_height",selector:{boolean:{}}},{...Ka,label:"e_close_panel_after"}]}]:[],Ra(this)]}get _cardsTitle(){return"e_cards"}get _cardsHint(){return"e_kiosk_cards_hint"}_renderExtra(){return"kiosk"!==this._config?.layout?super._renderExtra():t`${super._renderExtra()}
      <materia-panels-editor
        .hass=${this.hass}
        .lovelace=${this.lovelace}
        .panels=${this._config.panels}
        @value-changed=${e=>{e.stopPropagation(),this._setField("panels",e.detail.value)}}
      ></materia-panels-editor>`}});customElements.define("materia-panel-host-editor",class extends xt{_formData(){return{mode:"inline",timeout:30,gap:16,...this._config}}_sectionsSignature(){return this.hass?.locale?.language??""}get _sections(){const e=this.hass;return[{title:a("ed_layout",e),icon:"mdi:dock-bottom",fields:[{name:"mode",label:a("ed_panel_mode",e),selector:{select:{mode:"dropdown",options:[{value:"inline",label:a("ed_panel_mode_inline",e)},{value:"sheet",label:a("ed_panel_mode_sheet",e)}]}}},{name:"timeout",label:a("ed_panel_timeout",e),selector:{number:{min:0,max:300,step:1,mode:"box",unit_of_measurement:"s"}}},{name:"gap",label:a("ed_gap",e),selector:{number:{min:0,max:64,mode:"box"}}}]}]}_renderExtra(){return t`
      <materia-card-list-editor
        .hass=${this.hass}
        .lovelace=${this.lovelace}
        .cards=${Array.isArray(this._config.cards)?this._config.cards:[]}
        .label=${a("ed_cards",this.hass)}
        @value-changed=${e=>{e.stopPropagation(),this._commit({...this._config,cards:e.detail.value})}}
      ></materia-card-list-editor>
      <materia-panels-editor
        .hass=${this.hass}
        .lovelace=${this.lovelace}
        .panels=${this._config.panels}
        @value-changed=${e=>{e.stopPropagation(),this._setField("panels",e.detail.value)}}
      ></materia-panels-editor>
    `}});customElements.define("materia-stack-editor",class extends xt{_formData(){const e={direction:"column",gap:16,...this._config};return Number.isInteger(e.grow)&&(e.grow+=1),e}_sectionsSignature(){return`${"row"===this._config?.direction}|${this.hass?.locale?.language??""}`}_setField(e,t){"grow"===e&&"number"==typeof t&&(t=Math.max(0,Math.round(t)-1)),super._setField(e,t)}get _sections(){const e=this.hass;return[{title:a("ed_layout",e),icon:"mdi:view-split-horizontal",fields:[{name:"direction",label:a("ed_stack_direction",e),selector:{select:{mode:"dropdown",options:[{value:"column",label:a("ed_stack_column",e)},{value:"row",label:a("ed_stack_row",e)}]}}},{name:"gap",label:a("ed_gap",e),selector:{number:{min:0,max:64,mode:"box"}}},..."row"===this._config?.direction?[]:[{name:"grow",label:a("ed_stack_grow",e),selector:{number:{min:1,max:20,mode:"box"}}}]]}]}_renderExtra(){return t`<materia-card-list-editor
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      .cards=${Array.isArray(this._config.cards)?this._config.cards:[]}
      .label=${a("ed_cards",this.hass)}
      @value-changed=${e=>{e.stopPropagation(),this._commit({...this._config,cards:e.detail.value})}}
    ></materia-card-list-editor>`}});customElements.define("materia-media-header-editor",class extends xt{_formData(){return{variant:"default",show_source:!0,show_volume:!0,show_power:!0,...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",label:"e_player_in_art",selector:{entity:{domain:"media_player"}}},{name:"variant",selector:{select:{mode:"dropdown",options:[{value:"default",label:"e_defaul_source_title"},{value:"kiosk",label:"e_kiosk_chip_statio"}]}}},{name:"zone_name",label:"e_zone_name_defaul",selector:{text:{}}},{name:"device_name",label:"e_mh_device_name",selector:{text:{}}},{name:"stations_label",label:"e_stations_label",selector:{text:{}}},{name:"show_source",label:"e_source_button",selector:{boolean:{}}},{name:"source_menu",label:"e_source_menu",selector:{boolean:{}}},{name:"show_volume",label:"e_volume_ring",selector:{boolean:{}}},{name:"show_power",label:"e_power_menu_per",selector:{boolean:{}}},{name:"logo_fill",label:"e_statio_logos_fill",selector:{boolean:{}}}]},{title:"media_stations",icon:"mdi:radio",expanded:!1,fields:[{name:"stations",render:e=>Pt(this,e)}]},{title:"e_power_menu",icon:"mdi:power",expanded:!1,fields:[{name:"power_menu",render:e=>Mt(this,e?.items,t=>{const n={...e??{}};t?n.items=t:delete n.items,this._setField("power_menu",Object.keys(n).length?n:void 0)},"ed_power_menu_items")}]},Ra(this)]}});customElements.define("materia-volume-card-editor",class extends xt{_formData(){return{style:"knob",show_name:!0,...this._config}}_sectionsSignature(){return`${this._config?.style}|${!!this._config?.column}`}get _sections(){const e="tap"===this._config?.style&&this._config?.column;return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",label:"e_player_empty_art",selector:{entity:{domain:"media_player"}}},{name:"name",label:"e_name",selector:{text:{}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"style",selector:{select:{mode:"dropdown",options:[{value:"knob",label:"e_knob"},{value:"arc",label:"e_arc"},{value:"tap",label:"e_tap_vertic_slider"}]}}},..."tap"===this._config?.style?[{name:"column",label:"e_narrow_column",selector:{boolean:{}}}]:[],...e?[{name:"show_name",label:"e_show_name",selector:{boolean:{}}}]:[]]},Ra(this)]}});const Ua={active_entity:"entity",active_attributes:"attributes"};customElements.define("materia-tile-grid-editor",class extends xt{_formData(){const e={close_on_select:!0,...this._config};return e.active?.entity&&(e.active_entity=e.active.entity),null!=e.active?.attributes&&(e.active_attributes=[].concat(e.active.attributes)),e}_sectionsSignature(){return this.hass?.locale?.language??""}_setField(e,t){const n=Ua[e];if(!n)return super._setField(e,t);const a={...this._config?.active??{}};null==t||""===t||Array.isArray(t)&&!t.length?delete a[n]:a[n]=t,super._setField("active",Object.keys(a).length?a:void 0)}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",label:"e_player_rings_active",selector:{entity:{domain:"media_player"}}},{name:"name",label:"e_title",selector:{text:{}}},{name:"columns",selector:{number:{min:1,max:8,mode:"box"}}},{name:"tile",selector:{select:{mode:"dropdown",options:[{value:"logo",label:"e_logo"},{value:"cover",label:"e_cover"}]}}},{name:"tile_background",label:"e_tile_backgr",selector:{text:{}}},{name:"flat",label:"e_flat_no_card",selector:{boolean:{}}},{name:"close_on_select",label:a("ed_tile_close",this.hass),selector:{boolean:{}}},{name:"active_entity",label:a("ed_tile_active_entity",this.hass),selector:{entity:{domain:"media_player"}}},{name:"active_attributes",label:a("ed_tile_active_attributes",this.hass),selector:Dt}]},{title:"e_items",icon:"mdi:view-grid-outline",fields:[{name:"items",render:e=>Pt(this,e,"items",!0)}]}]}});const Za=(e,t)=>{const n={...e,...t};for(const e of["name","value"])""!==n[e]&&null!=n[e]||delete n[e];return n},Ja={};customElements.define("materia-switcher-editor",class extends xt{_formData(){return{bar:"tabs",...this._config}}_sectionsSignature(){return`${"connected"===this._config?.bar}|${this.hass?.locale?.language??""}`}get _sections(){const e=this.hass;return[{title:"e_switcher",icon:"mdi:tab",fields:[{name:"bar",label:a("ed_switcher_bar",e),selector:{select:{mode:"dropdown",options:[{value:"tabs",label:a("ed_switcher_tabs",e)},{value:"connected",label:a("ed_switcher_connected",e)}]}}},..."connected"===this._config?.bar?[{name:"size",label:a("ed_switcher_size",e),selector:{select:{mode:"dropdown",options:["xs","s","m","l","xl"]}}}]:[],{name:"name",label:"e_accessible_name",helper:"e_accessible_name_help",selector:{text:{}}},{name:"remember",label:"e_remember_sel",selector:{boolean:{}}},{name:"key",label:"e_storage_key",selector:{text:{}}}]}]}_renderExtra(){const e=this.hass;return t`<materia-item-list-editor
      min="1"
      .hass=${e}
      .items=${Array.isArray(this._config.items)?this._config.items:[]}
      .schema=${n=e,Ja[n?.locale?.language??""]??=[{name:"name",label:a("ed_item_name",n),selector:{text:{}}},{name:"value",label:a("ed_item_value",n),selector:{text:{}}}]}
      .itemLabel=${e=>e?.name}
      .fromForm=${Za}
      .newItem=${()=>({name:""})}
      .itemExtra=${(n,a)=>t`<materia-card-slot-editor
        .hass=${e}
        .lovelace=${this.lovelace}
        .card=${n?.card}
        @value-changed=${e=>{e.stopPropagation();const t={...n};e.detail.value?t.card=e.detail.value:delete t.card,a(t)}}
      ></materia-card-slot-editor>`}
      addLabel=${a("ed_items",e)}
      @value-changed=${e=>{e.stopPropagation(),this._commit({...this._config,items:e.detail.value})}}
    ></materia-item-list-editor>`;var n}});customElements.define("materia-toggle-chip-editor",class extends xt{get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{domain:["switch","input_boolean"]}}},{name:"name",label:"e_name_switch_label",template:!0,selector:{text:{}}},{name:"icon",selector:{icon:{}},context:{icon_entity:"entity"}},{name:"label_on",label:"e_text_when_on",template:!0,selector:{text:{}}},{name:"label_off",label:"e_text_when_off",template:!0,selector:{text:{}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"variant",selector:{select:{mode:"dropdown",options:[{value:"chip",label:"e_chip"},{value:"switch",label:"e_label_switch"}]}}}]}]}});const Qa=[{value:"primary",label:"e_primary"},{value:"secondary",label:"e_secondary"},{value:"tertiary",label:"e_tertiary"},{value:"error",label:"gt_state_error"},{value:"device",label:"sched_device"},{value:"primary-container",label:"e_primar_contai"},{value:"secondary-container",label:"e_second_contai"},{value:"tertiary-container",label:"e_tertia_contai"},{value:"error-container",label:"e_error_contai"},{value:"device-container",label:"e_device_contai"},{value:"primary-state",label:"e_primar_state"},{value:"secondary-state",label:"e_second_state"},{value:"tertiary-state",label:"e_tertia_state"},{value:"error-state",label:"e_error_state"},{value:"device-state",label:"e_device_state"},{value:"battery",label:"e_battery"}];customElements.define("materia-badge-editor",class extends xt{get _actionRole(){const e=["toggle","perform-action","call-service"],t=this._config?.tap_action?.action;if(t&&"none"!==t)return e.includes(t);const n=this._config?.hold_action?.action;return!!n&&"none"!==n&&e.includes(n)}_formData(){return{show_state:!1,variant:"secondary",...this._actionRole?{shape:"leaf"}:{},...this._config}}_sectionsSignature(){return`${this._config?.entity?"entity":"none"}|${this._actionRole?"verb":"nav"}`}get _sections(){const e=!!this._config?.entity,t=[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",selector:{entity:{}}},{name:"name",required:!0,template:!0,selector:{text:{}}},{name:"icon",required:!0,template:!0,selector:{icon:{}},context:{icon_entity:"entity"}},...this._actionRole?[{name:"shape",helper:"e_asymme_corner_rise",selector:{select:{mode:"dropdown",options:[{value:"leaf",label:"e_asymme_corner"},{value:"leaf-flip",label:"e_asymme_corner_mirror"}]}}}]:[],{name:"variant",selector:{select:{mode:"dropdown",options:Qa}}},{name:"secondary",label:"e_second_line",template:!0,helper:"e_one_quiet_line",selector:{text:{}}}]}];return e&&t.push({title:"e_state",icon:"mdi:state-machine",fields:[{name:"show_state",selector:{boolean:{}}},{name:"active_state",selector:{text:{}}},{name:"state_display",template:!0,selector:{text:{}}},{name:"busy_entity",label:"e_also_active_while",helper:"e_script_automa_timer",selector:{entity:{domain:["script","automation","timer","input_boolean","binary_sensor"]}}}]}),t.push({title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"color",label:"e_background",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_text_icon",color:!0,template:!0,selector:{text:{}}}]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{default_action:"toggle"}}},{name:"hold_action",helper:"e_hold_delibe_by",selector:{ui_action:{default_action:"none"}}},{name:"double_tap_action",selector:{ui_action:{default_action:"none"}}}]}),t}});class Xa extends(Vn(xt)){static properties={_expanded:{state:!0}};inGroup=!1;static styles=[xt.styles,this.mapStyles,i`
      .opt-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 16px;
        font-weight: 600;
        font-size: 14px;
      }
      .opt-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .opt-row {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .opt-row span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .opt-body {
        padding: 8px 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .opt-body materia-form {
        display: block;
        width: 100%;
      }
    `];setConfig(e){super.setConfig(e),this._expanded??=null}_formData(){return{variant:"tonal",size:"s",menu_position:"bottom-right",...this._config}}get _sections(){return[{title:"e_leadin_button",icon:"mdi:card-text-outline",fields:[{name:"icon",template:!0,selector:{icon:{}}},{name:"label",template:!0,selector:{text:{}}},{name:"tap_action",label:"sched_action",selector:{ui_action:{default_action:"more-info"}}}]},{title:"e_behavior",icon:"mdi:tune",fields:[{name:"entity",selector:{entity:{}}},{name:"active_state",label:"e_active_state",helper:"e_state_s_consid",selector:{text:{}}},{name:"morph_on_active",label:"e_morph_shape_when",selector:{boolean:{}}},{name:"preset_entity",label:"e_split_menu_entity",helper:"e_split_menu_entity_help",selector:{entity:{}}},this._config?.preset_entity?{name:"preset_attribute",label:"e_split_attribute",selector:{attribute:{entity_id:this._config.preset_entity}}}:{name:"attribute",label:"e_split_attribute",selector:{attribute:{entity_id:this._config?.entity}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"variant",selector:{select:{mode:"dropdown",options:[{value:"filled",label:"e_filled"},{value:"tonal",label:"e_tonal"},{value:"elevated",label:"e_elevated"},{value:"outlined",label:"e_outlined"}]}}},...this.inGroup?[]:[{name:"size",selector:{select:{mode:"dropdown",options:[{value:"xs",label:"e_extra_small"},{value:"s",label:"e_small"},{value:"m",label:"e_medium"},{value:"l",label:"e_large"},{value:"xl",label:"e_extra_large"}]}}}],{name:"menu_position",label:"e_menu_alignm",selector:{select:{mode:"dropdown",options:[{value:"bottom-right",label:"e_below_right_aligne"},{value:"bottom-left",label:"e_below_left_aligne"},{value:"top-right",label:"e_above_right_aligne"},{value:"top-left",label:"e_above_left_aligne"}]}}},{name:"color",label:"e_background",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_text_icon",color:!0,template:!0,selector:{text:{}}},{name:"wide",selector:{boolean:{}}},{name:"flex",label:a("ed_flex",this.hass),selector:{number:{min:0,max:12,step:.5,mode:"box"}}}]},{title:"e_disabled",icon:"mdi:cancel",expanded:!1,fields:[yt]}]}_optionSchema(e){return[ut(e?.icon)?{name:"icon",selector:{template:{}}}:{name:"icon",selector:{icon:{}}},{name:"label",selector:{text:{}}},{name:"value",label:"e_value_state_active",selector:{text:{}}},{name:"tap_action",label:"sched_action",selector:{ui_action:{}}}]}_renderExtra(){return t`${this._renderActionMap()}${this._renderOptions()}`}_renderOptions(){const e=Array.isArray(this._config.options)?this._config.options:[];return t`
      <div class="opt-header">
        <span>${a("e_menu_options",this.hass)}</span>
        <ha-icon-button @click=${this._addOption}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>

      ${oe((e,t)=>this._moveOption(e,t),e.map((e,n)=>t`
            <div class="opt-card">
              <div class="opt-row">
                <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
                <span>${e.label||(e.icon&&!ut(e.icon)?e.icon:a("e_option_n",this.hass,{n:n+1}))}</span>
                <ha-icon-button @click=${()=>this._toggleOption(n)}>
                  <ha-icon icon=${this._expanded===n?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
                </ha-icon-button>
                <ha-icon-button @click=${()=>this._removeOption(n)}>
                  <ha-icon icon="mdi:delete"></ha-icon>
                </ha-icon-button>
              </div>
              ${this._expanded===n?t`
                    <div class="opt-body">
                      <materia-form
                        .hass=${this.hass}
                        .data=${e}
                        .schema=${d(this._optionSchema(e),this.hass)}
                        .computeLabel=${ne}
                        .computeHelper=${ae}
                        @value-changed=${e=>this._optionChanged(n,e.detail.value)}
                      ></materia-form>
                    </div>
                  `:""}
            </div>
          `))}
    `}_addOption(){const e=[...this._config.options||[],{icon:"mdi:circle-outline"}];this._expanded=e.length-1,this._commit({...this._config,options:e})}_removeOption(e){const t=[...this._config.options||[]];t.splice(e,1),this._expanded===e&&(this._expanded=null),this._commit({...this._config,options:t})}_moveOption(e,t){const n=[...this._config.options||[]],[a]=n.splice(e,1);n.splice(t,0,a),this._expanded===e&&(this._expanded=t),this._commit({...this._config,options:n})}_optionChanged(e,t){const n=[...this._config.options||[]];n[e]={...n[e],...t},this._commit({...this._config,options:n})}_toggleOption(e){this._expanded=this._expanded===e?null:e}}customElements.define("materia-split-button-editor",Xa);class Ya extends xt{static properties={_expanded:{state:!0}};static styles=[xt.styles,i`
      .options-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 16px;
        font-weight: 600;
        font-size: 14px;
      }
      .option-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .option-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .option-header .glyph-note {
        flex: none;
        font-size: 11px;
        opacity: 0.6;
      }
      .option-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .option-body {
        padding: 8px 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .option-body materia-form {
        display: block;
        width: 100%;
      }
    `];setConfig(e){super.setConfig(e),this._expanded??=null}_formData(){return["transport","toolbar"].includes(this._config?.group)?{...this._config}:"standard"===this._config?.group?{size:"m",gap:8,padding:4,...this._config}:{group:"connected",size:"m",variant:"tonal",active_shape:"round",...this._config}}_sectionsSignature(){return`${this._config?.group||""}|${this._config?.preset||""}|${this._config?.multi_select?1:0}`}get _mediaSections(){const e=this._config?.group;return[{title:"e_setup",icon:"mdi:tune",fields:[this._groupField,{name:"entity",label:"e_player_in_art",selector:{entity:{domain:"media_player"}}},..."transport"===e?[{name:"size",label:"e_height_defaul_88",selector:{select:{mode:"dropdown",options:[{value:"m",label:"M (56dp)"},{value:"l",label:"L (96dp)"},{value:"xl",label:"XL (136dp)"}]}}}]:[{name:"align",label:"e_alignment",selector:{select:{mode:"dropdown",options:[{value:"center",label:"e_centre"},{value:"start",label:"e_left"}]}}}]]},..."toolbar"===e?[{title:"e_buttons",icon:"mdi:gesture-tap-button",fields:[{name:"buttons",render:e=>t`<materia-toolbar-buttons-editor
                    .hass=${this.hass}
                    .value=${e}
                    @value-changed=${e=>{e.stopPropagation(),this._setField("buttons",e.detail.value)}}
                  ></materia-toolbar-buttons-editor>`}]}]:[]]}get _groupField(){return{name:"group",label:"e_configuratio",selector:{select:{mode:"dropdown",options:[{value:"connected",label:"e_connec_segmen_entity"},{value:"standard",label:"e_standa_spaced_row"},{value:"transport",label:"e_media_transp_prev"},{value:"toolbar",label:"e_media_toolba_shuffl"}]}}}}get _isMediaGroup(){return["transport","toolbar"].includes(this._config?.group)}get _sections(){if(this._isMediaGroup)return this._mediaSections;const e="standard"===this._config?.group,t=[...Object.keys(Y).map(e=>({value:e,label:e.charAt(0).toUpperCase()+e.slice(1).replace(/-/g," ")})),{value:"custom",label:"al_mode_custom"}],n=[{title:"e_setup",icon:"mdi:tune",fields:[this._groupField,...e?[]:[{name:"entity",selector:{entity:{}}},{name:"attribute",selector:{text:{}}},{name:"preset",label:"e_color_preset",selector:{select:{mode:"dropdown",options:t}}},{name:"equal_width",label:"e_equal_width",selector:{boolean:{}}}],{name:"size",label:"e_size_applie_whole",selector:{select:{mode:"dropdown",options:[{value:"xs",label:"XS (32dp)"},{value:"s",label:"S (40dp)"},{value:"m",label:"M (56dp)"},{value:"l",label:"L (96dp)"},{value:"xl",label:"XL (136dp)"}]}}},...e?[]:[{name:"variant",label:"e_style",selector:{select:{mode:"dropdown",options:[{value:"filled",label:"e_filled"},{value:"tonal",label:"e_tonal"}]}}}],...e?[{name:"gap",label:"e_group_gap",selector:{number:{min:0,max:48,mode:"box",unit_of_measurement:"px"}}},{name:"padding",label:"e_group_padding",selector:{number:{min:0,max:48,mode:"box",unit_of_measurement:"px"}}}]:[{name:"active_shape",label:"e_active_shape",selector:{select:{mode:"dropdown",options:[{value:"round",label:"e_round_pill"},{value:"square",label:"e_square"}]}}},{name:"aria_label",label:"e_accessible_name",helper:"e_accessible_name_help",selector:{text:{}}}],...e?[]:[{name:"multi_select",label:"e_multi_select",selector:{boolean:{}}}],...!e&&this._config?.multi_select?[{name:"columns",label:"e_max_column",selector:{number:{min:1,max:8,mode:"box"}}}]:[]]}];return n.push({title:"e_disabled",icon:"mdi:cancel",expanded:!1,fields:[yt]}),"custom"===this._config?.preset&&n.push({title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"color_active",label:"e_active_color",color:!0,template:!0,selector:{text:{}}},{name:"color_on_active",label:"e_active_text_color",color:!0,template:!0,selector:{text:{}}}]}),n}get _optionSchema(){return[{name:"label",selector:{text:{}}},{name:"entity",label:"e_entity_option_button",selector:{entity:{}}},{name:"value",label:"e_value_state_active",selector:{text:{}}},{name:"active",label:"e_active_templa_overri",template:!0,selector:{text:{}}},{name:"icon",selector:{icon:{}}},{name:"tap_action",label:"sched_action",selector:{ui_action:{default_action:"call-service"}}}]}_renderButton(e,n){const a=Wn(t=>{t&&t.__item!==e&&(t.__item=e,t.inGroup=!0,t.setConfig(e))}),o=e=>{e.stopPropagation(),this._updateButton(n,e.detail.config)};return e.type?.endsWith("split")||e.type?.endsWith("split-button")||e.options?.length?t`<materia-split-button-editor .hass=${this.hass} ${a} @config-changed=${o}></materia-split-button-editor>`:t`<materia-button-editor .hass=${this.hass} ${a} @config-changed=${o}></materia-button-editor>`}get _listKey(){return"standard"===this._config?.group?"buttons":"options"}_renderExtra(){if(this._isMediaGroup)return t``;const e=this._listKey,n="buttons"===e,o=this._config[e]||[];return t`
      <div class="options-header">
        <span>${a(n?"e_buttons":"e_options",this.hass)}</span>
        <ha-icon-button @click=${this._addOption}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>

      ${oe((e,t)=>this._moveOption(e,t),o.map((e,o)=>t`
            <div class="option-card">
              <div class="option-header">
                <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
                <span>${[e.label,e.value,e.icon].find(e=>e&&!ut(e))||a(n?"e_button_n":"e_option_n",this.hass,{n:o+1})}</span>
                <ha-icon-button @click=${()=>this._toggleExpand(o)}>
                  <ha-icon icon=${this._expanded===o?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
                </ha-icon-button>
                <ha-icon-button @click=${()=>this._removeOption(o)}>
                  <ha-icon icon="mdi:delete"></ha-icon>
                </ha-icon-button>
              </div>
              ${this._expanded===o?t`
                    <div class="option-body">
                      ${n?this._renderButton(e,o):t`<materia-form
                            .hass=${this.hass}
                            .data=${e}
                            .schema=${d(this._optionSchema,this.hass)}
                            .computeLabel=${ne}
                            .computeHelper=${ae}
                            @value-changed=${e=>this._updateOptionForm(o,e.detail.value)}
                          ></materia-form>`}
                    </div>
                  `:""}
            </div>
          `))}
    `}_addOption(){const e=this._listKey,t=[...this._config[e]||[],"buttons"===e?{icon:"",variant:"tonal"}:{label:"",value:"",icon:""}];this._expanded=t.length-1,this._commit({...this._config,[e]:t})}_removeOption(e){const t=this._listKey,n=[...this._config[t]||[]];n.splice(e,1),this._expanded=null,this._commit({...this._config,[t]:n})}_moveOption(e,t){const n=this._listKey,a=[...this._config[n]||[]],[o]=a.splice(e,1);a.splice(t,0,o),this._expanded=null,this._commit({...this._config,[n]:a})}_updateOptionForm(e,t){const n=[...this._config.options||[]];n[e]={...n[e],...t},this._commit({...this._config,options:n})}_updateButton(e,t){this._commit({...this._config,buttons:this._config.buttons.map((n,a)=>a===e?t:n)})}_toggleExpand(e){this._expanded=this._expanded===e?null:e}}customElements.define("materia-button-group-editor",Ya);customElements.define("materia-checkbox-editor",class extends xt{get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{}}},{name:"name",template:!0,selector:{text:{}}},{name:"checked_entity",selector:{entity:{}}},{name:"checked_value",selector:{text:{}}},{name:"checked_values",label:"e_checked_all_values",selector:{text:{multiple:!0}}}]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{default_action:"toggle"}}},{name:"tap_action_checked",label:"e_action_checke",selector:{ui_action:{}}},{name:"tap_action_unchecked",label:"e_action_unchec",selector:{ui_action:{}}}]}]}});const eo=[{name:"label",label:"e_text",selector:{text:{}}},{name:"max",label:"e_range_up_to",selector:{number:{mode:"box",step:"any"}}}];customElements.define("materia-pill-editor",class extends xt{_formData(){return{background:!0,...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{}}},{name:"name",template:!0,selector:{text:{}}},{name:"icon",template:!0,selector:{icon:{}},context:{icon_entity:"entity"}},{name:"state_display",template:!0,selector:{text:{}}}]},{title:"e_ranges",icon:"mdi:format-list-numbered",fields:[{name:"ranges",render:e=>Ot(this,"ranges",e,{schema:eo,itemLabel:e=>[e.label,null!=e.max?`≤ ${e.max}`:""].filter(Boolean).join(" "),addLabel:"e_ranges"})}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"color",label:"e_color",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_text_icon",color:!0,template:!0,selector:{text:{}}},{name:"background",selector:{boolean:{}}}]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{}}}]}]}});class to extends xt{static properties={_expanded:{state:!0}};static styles=[xt.styles,i`
      .options-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 16px;
        font-weight: 600;
        font-size: 14px;
      }
      .option-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .option-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      }
      .option-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .option-body {
        padding: 8px 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .option-body ha-form {
        display: block;
        width: 100%;
      }
    `];setConfig(e){super.setConfig(e),this._expanded??=null}get _isList(){return"list"===this._config?.mode||null==this._config?.mode&&Array.isArray(this._config?.items)}_formData(){return{position:"auto",menu_variant:"surface",...this._config,mode:this._isList?"list":"select"}}_sectionsSignature(){return this._isList?"list":"select"}_setField(e,t){if("mode"!==e)return super._setField(e,t);const n={...this._config};"list"===t?(n.mode="list",n.items??=n.entity?[n.entity]:[]):(delete n.mode,delete n.items),this._commit(n)}get _modeField(){return{name:"mode",label:"ed_menu_mode",selector:{select:{mode:"dropdown",options:[{value:"select",label:"ed_menu_mode_select"},{value:"list",label:"ed_menu_mode_list"}]}}}}get _sections(){return this._isList?[{title:"e_content",icon:"mdi:card-text-outline",fields:[this._modeField,{name:"icon",selector:{icon:{}}},{name:"name",label:"ed_menu_button_label",selector:{text:{}}},{name:"color",label:"ed_menu_icon_color",selector:{select:{mode:"dropdown",custom_value:!0,options:[{value:"error",label:"ed_menu_color_error"}]}}},{name:"variant",selector:{select:{mode:"dropdown",options:[{value:"default",label:"e_defaul_48_px"},{value:"kiosk",label:"e_kiosk_44_px"}]}}}]}]:[{title:"e_content",icon:"mdi:card-text-outline",fields:[this._modeField,{name:"entity",selector:{entity:{}}},{name:"name",template:!0,selector:{text:{}}},{name:"icon",template:!0,selector:{icon:{}},context:{icon_entity:"entity"}},{name:"position",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"e_auto_flips_fit"},{value:"below",label:"e_below"},{value:"above",label:"e_above"}]}}}]},{title:"e_substate",icon:"mdi:format-text-variant-outline",fields:[{name:"substate",label:"e_substa_text_templa",template:!0,selector:{text:{}}},{name:"substate_entity",label:"e_from_entity",selector:{entity:{}}},{name:"substate_attribute",label:"e_entity_attrib_option",selector:{text:{}}},{name:"substate_separator",label:"e_separator",selector:{select:{mode:"dropdown",custom_value:!0,options:[{value:"•",label:"e_dot"},{value:"–",label:"e_dash"},{value:"/",label:"e_slash"}]}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"color",label:"e_background",color:!0,template:!0,selector:{text:{}}},{name:"color_on",label:"e_text_icon",color:!0,template:!0,selector:{text:{}}},{name:"menu_variant",label:"e_menu_style",selector:{select:{mode:"dropdown",options:[{value:"surface",label:"e_surfac_classi"},{value:"expressive",label:"e_expres_contai_tone"}]}}},{name:"menu_color",label:"e_menu_panel_color",color:!0,selector:{text:{}}},{name:"menu_color_on",label:"e_menu_text_color",color:!0,selector:{text:{}}}]}]}get _optionSchema(){return[{name:"label",selector:{text:{}}},{name:"value",required:!0,selector:{text:{}}},{name:"secondary",label:"e_second_text_templa",selector:{template:{}}},{name:"icon",selector:{icon:{}}}]}_renderExtra(){return this._isList?t`<div class="options-header"></div>${Mt(this,this._config.items,e=>this._commit({...this._config,items:e??[]}))}`:t`
      <div class="options-header">
        <span>${a("e_options",this.hass)}</span>
        <ha-icon-button @click=${this._addOption}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>

      ${oe((e,t)=>this._moveOption(e,t),(this._config.options||[]).map((e,n)=>t`
            <div class="option-card">
              <div class="option-header">
                <ha-icon class="drag-handle" icon="mdi:drag"></ha-icon>
                <span>${e.label||e.value||a("e_option_n",this.hass,{n:n+1})}</span>
                <ha-icon-button @click=${()=>this._toggleExpand(n)}>
                  <ha-icon icon=${this._expanded===n?"mdi:chevron-up":"mdi:chevron-down"}></ha-icon>
                </ha-icon-button>
                <ha-icon-button @click=${()=>this._removeOption(n)}>
                  <ha-icon icon="mdi:delete"></ha-icon>
                </ha-icon-button>
              </div>
              ${this._expanded===n?t`
                    <div class="option-body">
                      <ha-form
                        .hass=${this.hass}
                        .data=${e}
                        .schema=${d(this._optionSchema,this.hass)}
                        .computeLabel=${ne}
                        .computeHelper=${ae}
                        @value-changed=${e=>this._updateOptionForm(n,e.detail.value)}
                      ></ha-form>
                    </div>
                  `:""}
            </div>
          `))}
      ${this._renderStateColors()}
    `}_renderStateColors(){const e=Array.isArray(this._config.state_colors)?this._config.state_colors:[];return t`
      <div class="options-header">
        <span>${a("e_state_colors",this.hass)}</span>
        <ha-icon-button @click=${this._addStateColor}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>
      ${e.map((e,n)=>t`
          <div class="option-card">
            <div class="option-header">
              <span>${this._stateLabel(e.state)||a("e_state_n",this.hass,{n:n+1})}</span>
              <ha-icon-button @click=${()=>this._removeStateColor(n)}>
                <ha-icon icon="mdi:delete"></ha-icon>
              </ha-icon-button>
            </div>
            <div class="option-body">
              <materia-draft-text
                .hass=${this.hass}
                .label=${a("e_state_csv",this.hass)}
                .value=${this._stateLabel(e.state)}
                @value-changed=${e=>{e.stopPropagation(),this._updateStateColor(n,"state",this._parseStateInput(e.detail.value))}}
              ></materia-draft-text>
              <materia-color-picker
                .hass=${this.hass}
                .label=${a("e_background",this.hass)}
                .value=${e.color||""}
                @value-changed=${e=>{e.stopPropagation(),this._updateStateBackground(n,e.detail.value)}}
              ></materia-color-picker>
              <materia-color-picker
                .hass=${this.hass}
                .label=${a("e_text_icon",this.hass)}
                .value=${e.color_on||""}
                .ink=${!0}
                @value-changed=${e=>{e.stopPropagation(),this._updateStateColor(n,"color_on",e.detail.value)}}
              ></materia-color-picker>
            </div>
          </div>
        `)}
    `}_stateLabel(e){return Array.isArray(e)?e.join(", "):e||""}_parseStateInput(e){const t=(e||"").trim();return t.includes(",")?t.split(",").map(e=>e.trim()).filter(Boolean):t}_addStateColor(){const e=[...this._config.state_colors||[],{}];this._commit({...this._config,state_colors:e})}_removeStateColor(e){const t=[...this._config.state_colors||[]];t.splice(e,1);const n={...this._config};t.length?n.state_colors=t:delete n.state_colors,this._commit(n)}_updateStateBackground(e,t){const n=[...this._config.state_colors||[]];n[e]&&(n[e]=pt(n[e],"color",t),this._commit({...this._config,state_colors:n}))}_updateStateColor(e,t,n){const a=(this._config.state_colors||[]).map(e=>({...e}));a[e]&&(""===n||null==n?delete a[e][t]:a[e][t]=n,this._commit({...this._config,state_colors:a}))}_addOption(){const e=[...this._config.options||[],{label:"",value:"",icon:""}];this._expanded=e.length-1,this._commit({...this._config,options:e})}_removeOption(e){const t=[...this._config.options||[]];t.splice(e,1),this._expanded===e&&(this._expanded=null),this._commit({...this._config,options:t})}_moveOption(e,t){const n=[...this._config.options||[]],[a]=n.splice(e,1);n.splice(t,0,a),this._expanded===e&&(this._expanded=t),this._commit({...this._config,options:n})}_updateOptionForm(e,t){const n=[...this._config.options||[]];n[e]={...n[e],...t},this._commit({...this._config,options:n})}_toggleExpand(e){this._expanded=this._expanded===e?null:e}}customElements.define("materia-menu-editor",to);customElements.define("materia-media-progress-editor",class extends xt{_formData(){return{variant:"default",show_times:!0,seekable:!0,...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{domain:"media_player"}}},{name:"variant",selector:{select:{mode:"dropdown",options:[{value:"default",label:"e_default"},{value:"player",label:"e_player_handle_drag"}]}}},{name:"show_times",selector:{boolean:{}}},{name:"seekable",selector:{boolean:{}}},{name:"live",label:"e_live_stream",helper:"e_keep_track_full",selector:{boolean:{}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"color",label:"e_wave_color",color:!0,template:!0,selector:{text:{}}}]},Ra(this)]}});customElements.define("materia-media-editor",class extends xt{_formData(){return{variant:"default",..."player"===this._config?.variant&&{art_size:"auto"},show_art:!0,show_titles:!0,scroll_title:!0,show_app:!0,live_logo:!0,off_animation:!0,...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",required:!0,selector:{entity:{domain:"media_player"}}},{name:"name",label:"e_title",template:!0,selector:{text:{}}},{name:"subtitle",template:!0,selector:{text:{}}},{name:"image",helper:"e_defaul_entity_s2",template:!0,selector:{text:{}}},{name:"fallback_image",helper:"e_shown_when_there",selector:{text:{}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"variant",selector:{select:{mode:"dropdown",options:[{value:"default",label:"e_defaul_centre_editor"},{value:"player",label:"e_player_expres_now"}]}}},{name:"show_art",selector:{boolean:{}}},{name:"art_size",label:"e_art_size_auto",selector:{select:{custom_value:!0,mode:"dropdown",options:[{value:"auto",label:"e_auto_fits_space"},{value:"fill",label:"e_fill_width"},{value:"240",label:"240 px"},{value:"320",label:"320 px"}]}}},{name:"art_max",label:"e_larges_art_size",selector:{number:{min:136,max:800,mode:"box"}}},{name:"show_titles",label:"e_title_row_player",selector:{boolean:{}}},{name:"scroll_title",label:"e_scroll_title",selector:{boolean:{}}},{name:"show_app",label:"e_app_chip_player",selector:{boolean:{}}},{name:"live_logo",label:"e_live_radio_logo",selector:{boolean:{}}},..."player"===this._config?.variant?[{name:"off_animation",label:"e_media_off_animation",selector:{boolean:{}}}]:[]]},{title:"e_actions",icon:"mdi:gesture-tap",fields:[{name:"tap_action",selector:{ui_action:{default_action:"player"===this._config?.variant?"none":"more-info"}}}]},Ra(this)]}});customElements.define("materia-clock-editor",class extends xt{_formData(){return{hand_width:5,size:10,show_seconds:!0,numbers:"cardinal",...this._config}}get _sections(){return[{title:"e_clock",icon:"mdi:clock-outline",fields:[{name:"numbers",selector:{select:{mode:"dropdown",options:[{value:"cardinal",label:"e_cardin_12_3"},{value:"all",label:"e_all_1_12"},{value:"dots",label:"e_hour_dots"},{value:"none",label:"level_none"}]}}},{name:"show_seconds",selector:{boolean:{}}},{name:"second_dot",label:"e_second_hand_as",selector:{boolean:{}}},{name:"smooth",label:"e_smooth_second_hand",selector:{boolean:{}}},{name:"cookie",label:"e_cookie_face_12",selector:{boolean:{}}},{name:"digital",label:"e_digita_readou_hh",selector:{boolean:{}}},{name:"date",label:"e_show_date",selector:{boolean:{}}},{name:"hand_width",label:"e_hand_thickn",selector:{number:{min:1,max:12,step:.5,mode:"slider"}}},{name:"size",label:"e_size_10_fill",selector:{number:{min:1,max:10,step:1,mode:"slider"}}}]},{title:"e_appearance",icon:"mdi:palette-outline",fields:[{name:"face_color",label:"e_face",color:!0,selector:{text:{}}},{name:"number_color",label:"e_numbers",color:!0,selector:{text:{}}},{name:"hand_color",label:"e_hands",color:!0,selector:{text:{}}},{name:"second_color",label:"e_second_hand",color:!0,selector:{text:{}}}]}]}});customElements.define("materia-volume-ring-editor",class extends xt{get _sections(){return[{title:"e_content",icon:"mdi:card-text-outline",fields:[{name:"entity",label:"e_player_in_art",selector:{entity:{domain:"media_player"}}}]},Ra(this)]}});customElements.define("materia-media-source-editor",class extends xt{_formData(){return{mode:"cycle",...this._config}}get _sections(){return[{title:"e_content",icon:"mdi:import",fields:[{name:"entity",label:"e_player_in_art",selector:{entity:{domain:"media_player"}}},{name:"mode",selector:{select:{mode:"dropdown",options:[{value:"cycle",label:"e_cycle_tap_next"},{value:"menu",label:"e_menu_pick_from"}]}}}]}]}}),ee.define=te;
