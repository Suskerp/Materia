# One-time schedules and plans

## Set a date & time (no automation)

"Set a date & time" only stores the chosen moment in an `input_datetime`
helper. It makes no Scheduler calls. Automations can trigger on the helper.

```yaml
type: custom:materia-schedule
presentation: datetime
datetime_entity: input_datetime.arrival_home
name: I'm arriving home
icon: mdi:home-clock        # optional, default mdi:calendar-clock
```

- The card shows the moment of the helper as long as it is in the future. After that, or
  when the moment is unknown, it shows "Not set".
- Confirm calls `input_datetime.set_datetime` with `datetime: "YYYY-MM-DD HH:MM:SS"`
  (local time).
- Clear needs two taps. It sets the helper to 2000-01-01 00:00. That moment is in the past,
  so no automation triggers on it.
- A helper with only a date gets a date picker. Clear sets it to 2000-01-01.
- A helper with only a time gets a time picker. It has no Clear, because a time cannot be
  in the past.
- Quick-pick chips are optional, as on the one-moment card.

## One moment (the simple path)

A "One moment" card runs actions around one date and time. In the visual editor, pick "One
moment" as the purpose of the card. Then give the card a title and add the steps. Each step
is an action from the action picker of Home Assistant. It runs at the moment itself, or
some time before or after it. The visual editor writes:

```yaml
type: custom:materia-schedule
presentation: moment
name: I'm arriving home
manager_tag: materia_moment_k3x9qa   # generated, keeps this card's entries together
steps:
  - offset_minutes: -180
    action:
      action: perform-action
      perform_action: climate.set_hvac_mode
      target: { entity_id: climate.living_room }
      data: { hvac_mode: heat }
  - offset_minutes: 0
    action:
      action: perform-action
      perform_action: light.turn_on
      target: { entity_id: light.hallway }
```

The card shows "Not scheduled" until someone picks a date and time. When you save, the card
makes one Scheduler entry per step. Each entry has:

- `repeat_type: single`
- a timeslot with only a start
- the same `start_date` and `end_date`

Scheduler deletes each entry after it runs. So after the last step the card shows "Not
scheduled" again, and there is nothing to clean up. An entry can miss its moment, for example when Home
Assistant is off. The card does not show such an entry as scheduled.

Quick-pick chips (`presets`) and the "When…" tab (`triggers`) are optional. They appear only
when you set them.

## Manager

The manager lists the schedules of its `targets`. Without `schedule_types` it
offers only periods that repeat every week. Add `once` and `plan` to offer those too.

```yaml
type: custom:materia-schedule
presentation: manager
manage_schedules: true
editor_presentation: popup
name: Planning
manager_tag: materia_house_plans
schedule_types:
  - once
  - window
  - plan
targets:
  - entity: switch.example
    name: Example device
    actions:
      - service: switch.turn_on
        label: Turn on
      - service: switch.turn_off
        label: Turn off
plans:
  - key: coming_home
    name: Coming home
    icon: m3o:home
    phases:
      - name: Prepare the house
        offset_minutes: -120
        action:
          service: script.turn_on
          entity_id: script.prepare_home
      - name: Set home mode
        offset_minutes: 0
        action:
          service: script.turn_on
          entity_id: script.arrive_home
```

Each phase of a plan becomes a separate Scheduler entry. Each entry has:

- `repeat_type: single`
- one timeslot with only a start
- a date range of that one day

The entries have the same `materia_plan_*` tag. With that tag, the manager can show, turn on or off, change
and delete them as one plan. The manager stores the arrival time separately from the time of
each phase. So the offsets stay the same when you change the plan.

The scripts must be short, and their actions must run at once. Do not put a delay of hours in
a script. Scheduler takes care of the long waits, so a plan continues after a restart of Home
Assistant.
