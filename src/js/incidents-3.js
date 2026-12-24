/* Incidents: Congo River Rapids, The Curse at Alton Manor, Runaway Mine Train */
'use strict';

(function () {
  const D = OPM.DATA;
  const { choose, multi, sw, toggles, hold, slider, code, bolts, call999 } = OPM.B;

  D.INCIDENTS.push(
    /* ---------------- CONGO RIVER RAPIDS ---------------- */
    {
      id: 'congo-minor', rideId: 'congo-river-rapids', severity: 0, title: 'Pump 2 pressure warning',
      brief: 'Pump 2 has dropped pressure and the water level is low. Rafts are held at the station.',
      steps: [
        choose('Read the panel', 'Pump 1: OK. Pump 2: LOW PRESSURE. Channel level: LOW. What is the cause?',
          ['Pump 2 fault', 'Raft puncture', 'Loose restraint', 'Lift chain fault'], 0),
        toggles('Isolate pump 2', 'Switch OFF Pump 2. Leave Pump 1 ON and Control Panel ON.',
          [sw('Pump 2', true, false), sw('Pump 1', true, true), sw('Control Panel', true, true)], 'Isolate'),
        slider('Pump 2 line pressure', 'Set line pressure into the green zone (4.0-4.5 bar).', 'Line pressure', 0, 8, 4.0, 4.5, 3.1, ' bar'),
        code('Pump reset', 'Enter: PUMP 2, PRESSURE, TEST, RESET.',
          ['PUMP 2', 'PRESSURE', 'TEST', 'RESET'], ['TEST', 'PUMP 2', 'RESET', 'PRESSURE'])
      ]
    },
    {
      id: 'congo-medium', rideId: 'congo-river-rapids', severity: 1, title: 'Raft stuck in the rapids channel',
      brief: 'A raft is stuck in the channel. Guests are on board and the water is still flowing.',
      steps: [
        choose('First action', 'A raft is stuck in the flowing channel. What first?',
          ['Tell guests to jump out', 'Stop the pumps and send the water rescue team', 'Increase the water flow', 'Send the next raft'], 1),
        toggles('Stop the pumps', 'Switch OFF Pump 1 and Pump 2. Leave Comms ON.',
          [sw('Pump 1', true, false), sw('Pump 2', true, false), sw('Comms', true, true)], 'Stop pumps'),
        hold('Drain the channel', 'Lower the channel level into the green zone (20-30%).', 'Channel level', 20, 30),
        code('Channel reset', 'Enter: GATE, DRAIN, RELEASE, RESET.',
          ['GATE', 'DRAIN', 'RELEASE', 'RESET'], ['DRAIN', 'RESET', 'GATE', 'RELEASE']),
        choose('Guest exit', 'How do guests leave the raft?',
          ['Jump into the water', 'Water rescue team fits life jackets and helps them out one at a time', 'Climb the channel wall alone', 'Wait for the pumps to restart'], 1)
      ]
    },
    {
      id: 'congo-major', rideId: 'congo-river-rapids', severity: 2, title: 'Raft capsized - guests in the water',
      brief: 'A raft has tipped in the channel. Guests are in the water. A water rescue is needed now.',
      steps: [
        multi('Request resources', 'Select all you need for a water rescue.',
          ['Water rescue team', 'Medical standby', 'Ride photographer', 'Maintenance stores'], [0, 1], 'Request resources'),
        toggles('Stop the pumps', 'Switch OFF Pump 1 and Pump 2. Turn Evac Lighting ON.',
          [sw('Pump 1', true, false), sw('Pump 2', true, false), sw('Evac Lighting', false, true)], 'Stop pumps'),
        hold('Drain the channel', 'Lower the channel level into the green zone (15-25%).', 'Channel level', 15, 25),
        code('Rescue order', 'Enter: PUMPS, GATE, RESCUE, RESET.',
          ['PUMPS', 'GATE', 'RESCUE', 'RESET'], ['GATE', 'RESET', 'PUMPS', 'RESCUE']),
        choose('Guest care', 'Guests are out of the water. What next?',
          ['Send them back to the queue', 'Warm them, check them over and call medical staff for anyone hurt', 'Ask them to leave the park', 'Restart the pumps'], 1)
      ]
    },
    {
      id: 'congo-critical', rideId: 'congo-river-rapids', severity: 3, title: 'Guest unresponsive in the water',
      brief: 'A guest is in the water and unresponsive. Ambulance and the Fire & Rescue water team are needed now.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the water rescue. Ambulance for the unresponsive guest.'),
        toggles('Stop the pumps', 'Switch OFF Pump 1 and Pump 2. Turn Evac Lighting ON.',
          [sw('Pump 1', true, false), sw('Pump 2', true, false), sw('Evac Lighting', false, true)], 'Stop pumps'),
        hold('Drain the channel', 'Lower the channel level into the green zone (15-25%).', 'Channel level', 15, 25),
        code('Emergency order', 'Enter: PUMPS, GATE, RESCUE, RESET.',
          ['PUMPS', 'GATE', 'RESCUE', 'RESET'], ['RESCUE', 'RESET', 'PUMPS', 'GATE']),
        choose('After handover', 'The guest is with the paramedics. What do you do?',
          ['Restart the ride', 'Keep the plant isolated and preserve the scene for the investigation', 'Clean the channel at once', 'Go home'], 1)
      ]
    },

    /* ---------------- THE CURSE AT ALTON MANOR ---------------- */
    {
      id: 'curse-minor', rideId: 'curse-at-alton-manor', severity: 0, title: 'Animatronic fault in the seance room',
      brief: 'The seance room animatronic has frozen mid-scene. The ride is held.',
      steps: [
        choose('Read the panel', 'Show control: FAULT. Animatronic 4: NO RESPONSE. House lights: OK. What is the fault?',
          ['Animatronic 4 show unit', 'House lighting failure', 'Ride drive fault', 'Brake fault'], 0),
        toggles('Isolate the show', 'Switch OFF Show Control and Animatronic Power. Leave House Lighting ON.',
          [sw('Show Control', true, false), sw('House Lighting', true, true), sw('Animatronic Power', true, false)], 'Isolate'),
        bolts('Refit show unit', 'Tighten all four bolts on the animatronic mount.', 4),
        code('Show reset', 'Enter: SHOW, UNIT 4, TEST, RESET.',
          ['SHOW', 'UNIT 4', 'TEST', 'RESET'], ['UNIT 4', 'RESET', 'SHOW', 'TEST'])
      ]
    },
    {
      id: 'curse-medium', rideId: 'curse-at-alton-manor', severity: 1, title: 'Show effects lost - ride stopped in the dark',
      brief: 'The show effects have failed and a car is stopped in the dark. Guests are calling from inside.',
      steps: [
        choose('First action', 'The ride is stopped in the dark. What first?',
          ['Run the show again', 'Turn emergency lighting on and isolate the ride drive', 'Tell guests to walk out', 'Restart the ride'], 1),
        toggles('Bring up emergency systems', 'Turn Emergency Lighting ON. Switch OFF Show Power and Ride Drive.',
          [sw('Emergency Lighting', false, true), sw('Show Power', true, false), sw('Ride Drive', true, false)], 'Apply settings'),
        hold('Lighting level', 'Raise emergency lighting into the green zone (60-70%).', 'Lighting level', 60, 70),
        code('Evacuation reset', 'Enter: LIGHTS, UNLOCK, RELEASE, RESET.',
          ['LIGHTS', 'UNLOCK', 'RELEASE', 'RESET'], ['UNLOCK', 'RESET', 'LIGHTS', 'RELEASE']),
        choose('Guest care', 'What do you tell guests on the ride channel?',
          ['Stay seated, we are coming to help you', 'Walk out on your own', 'Cover your eyes', 'Nothing'], 0)
      ]
    },
    {
      id: 'curse-major', rideId: 'curse-at-alton-manor', severity: 2, title: 'Power loss with guests on board - panic reported',
      brief: 'The dark ride has lost power with guests on board. Guests are shouting and one reports feeling unwell.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.',
          ['Evacuation team', 'Emergency lighting', 'Medical standby', 'Marketing team'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the ride', 'Switch OFF Show Power and Ride Drive. Turn Evac Lighting ON.',
          [sw('Show Power', true, false), sw('Ride Drive', true, false), sw('Evac Lighting', false, true)], 'Isolate'),
        hold('Lighting level', 'Raise emergency lighting into the green zone (60-70%).', 'Lighting level', 60, 70),
        code('Evacuation order', 'Enter: LIGHTS, UNLOCK, RELEASE, EVAC.',
          ['LIGHTS', 'UNLOCK', 'RELEASE', 'EVAC'], ['RELEASE', 'EVAC', 'LIGHTS', 'UNLOCK']),
        choose('Guest evacuation', 'How do you move guests through the dark ride?',
          ['Alone in the dark', 'With staff along the lit marked route, checking each guest', 'Down the maintenance ladder', 'Wait for power'], 1)
      ]
    },
    {
      id: 'curse-critical', rideId: 'curse-at-alton-manor', severity: 3, title: 'Smoke in the ride building',
      brief: 'Smoke has been reported inside the ride building. Guests are inside and the ride is being evacuated.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the fire and smoke. Ambulance for smoke inhalation.'),
        toggles('Isolate and ventilate', 'Switch OFF Show Power and Ride Drive. Turn Extraction ON.',
          [sw('Show Power', true, false), sw('Ride Drive', true, false), sw('Extraction', false, true)], 'Apply settings'),
        hold('Emergency lighting', 'Raise emergency lighting into the green zone (60-70%).', 'Lighting level', 60, 70),
        code('Emergency release', 'Enter: ALARM, UNLOCK, RELEASE, EVAC.',
          ['ALARM', 'UNLOCK', 'RELEASE', 'EVAC'], ['UNLOCK', 'EVAC', 'ALARM', 'RELEASE']),
        choose('Fire service handover', 'What do you give the fire officer first?',
          ['Isolation status, guest count and building layout', 'The ride script', 'A coffee', 'The gift shop keys'], 0)
      ]
    },

    /* ---------------- RUNAWAY MINE TRAIN ---------------- */
    {
      id: 'mine-train-minor', rideId: 'runaway-mine-train', severity: 0, title: 'Coupling wear warning',
      brief: 'The coupling between the locomotive and the first car is worn. The train is held in the station.',
      steps: [
        choose('Read the panel', 'Coupling sensor: WORN. Brakes: OK. Drive motor: OK. What is the fault?',
          ['Worn coupling', 'Brake failure', 'Lift motor fault', 'Track fault'], 0),
        toggles('Isolate the station', 'Switch OFF Drive Motor and Train Power. Leave Comms ON.',
          [sw('Drive Motor', true, false), sw('Comms', true, true), sw('Train Power', true, false)], 'Isolate'),
        bolts('Replace coupling bolts', 'Tighten all five coupling bolts.', 5),
        code('Train reset', 'Enter: COUPLING, TEST, MOTOR, RESET.',
          ['COUPLING', 'TEST', 'MOTOR', 'RESET'], ['MOTOR', 'COUPLING', 'RESET', 'TEST'])
      ]
    },
    {
      id: 'mine-train-medium', rideId: 'runaway-mine-train', severity: 1, title: 'Train stalled in the tunnel',
      brief: 'The mine train has stalled inside the tunnel with guests on board.',
      steps: [
        choose('First action', 'The train is stalled in the tunnel. What first?',
          ['Send a second train', 'Isolate drive power and secure the train', 'Tell guests to climb out', 'Restart the motor'], 1),
        toggles('Isolate the train', 'Switch OFF Train Power and Drive Motor. Turn Tunnel Lights ON.',
          [sw('Train Power', true, false), sw('Drive Motor', true, false), sw('Tunnel Lights', false, true)], 'Isolate'),
        hold('Release brake pressure', 'Bleed brake pressure into the green zone (35-50%).', 'Brake pressure', 35, 50),
        code('Evacuation order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['BRAKE', 'EVAC', 'LIGHTS', 'RELEASE']),
        choose('Guest exit', 'How do guests leave the tunnel?',
          ['Walk along the track', 'With the evacuation team along the lit walkway', 'Climb through the train windows', 'Stay seated'], 1)
      ]
    },
    {
      id: 'mine-train-major', rideId: 'runaway-mine-train', severity: 2, title: 'Brake failure - train overshot the station',
      brief: 'The train failed to stop and overshot the station into the buffer area. Guests are on board.',
      steps: [
        multi('Request resources', 'Select all you need for the recovery.',
          ['Evacuation team', 'Medical standby', 'Recovery team', 'Gift shop staff'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the line', 'Switch OFF Train Power and Drive Motor. Turn Station Brakes ON.',
          [sw('Train Power', true, false), sw('Drive Motor', true, false), sw('Station Brakes', false, true)], 'Isolate'),
        hold('Recovery pressure', 'Set recovery hydraulic pressure into the green zone (30-45%).', 'Recovery pressure', 30, 45),
        code('Recovery order', 'Enter: BRAKE, RELEASE, WINCH, RESET.',
          ['BRAKE', 'RELEASE', 'WINCH', 'RESET'], ['WINCH', 'RESET', 'BRAKE', 'RELEASE']),
        choose('Next step', 'Guests are unhurt and off the train. What now?',
          ['Reopen the ride', 'Keep it closed and inspect the brakes and track before testing', 'Blame the driver', 'Send the train again'], 1)
      ]
    },
    {
      id: 'mine-train-critical', rideId: 'runaway-mine-train', severity: 3, title: 'Train derailed - injuries reported',
      brief: 'A train has derailed on the curve by the canyon. Guests are trapped and injured.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the rescue. Ambulance for the injured guests.'),
        toggles('Isolate the line', 'Switch OFF Train Power, Drive Motor and Traction Power.',
          [sw('Train Power', true, false), sw('Drive Motor', true, false), sw('Traction Power', true, false)], 'Isolate'),
        hold('Release brake pressure', 'Set brake pressure into the green zone (20-35%).', 'Brake pressure', 20, 35),
        code('Rescue order', 'Enter: BRAKE, RELEASE, WINCH, EVAC.',
          ['BRAKE', 'RELEASE', 'WINCH', 'EVAC'], ['WINCH', 'EVAC', 'BRAKE', 'RELEASE']),
        choose('Handover', 'What does the incident commander need from you first?',
          ['Isolation confirmed and the number of guests on board', 'The queue time', 'A coffee', 'The music playlist'], 0)
      ]
    }
  );
})();
