/* Extra incidents: Nemesis Reborn, The Smiler, Oblivion */
'use strict';

(function () {
  const D = OPM.DATA;
  const { choose, multi, sw, toggles, hold, slider, code, bolts, call999 } = OPM.B;

  D.INCIDENTS.push(
    /* ---------------- NEMESIS REBORN ---------------- */
    {
      id: 'nemesis-minor-2', rideId: 'nemesis-reborn', severity: 0, title: 'Restraint lock warning on row 4',
      brief: 'Row 4 is not giving a locked signal. The train is held at the station with no guests on board.',
      steps: [
        choose('Read the panel', 'Row 4 lock: NO SIGNAL. Rows 1-3 and 5-8: LOCKED. Brakes: OK. What is the fault?', 
          ['Brake failure', 'Row 4 restraint lock', 'Lift chain snapped', 'Restraint too loose'], 1,
          'Only one row is reporting a problem.'),
        toggles('Isolate the station', 'Switch OFF Station Power and Restraint Bus. Leave Comms ON.',
          [sw('Station Power', true, false), sw('Comms', true, true), sw('Restraint Bus', true, false)], 'Isolate'),
        bolts('Refit the lock sensor', 'Tighten all four bolts on the row 4 lock sensor.', 4),
        code('Restraint reset', 'Enter: ROW 4, LOCK, TEST, RESET.',
          ['ROW 4', 'LOCK', 'TEST', 'RESET'], ['LOCK', 'RESET', 'ROW 4', 'TEST'])
      ]
    },
    {
      id: 'nemesis-minor-3', rideId: 'nemesis-reborn', severity: 0, title: 'Proximity switch misread',
      brief: 'The transfer track will not move because a proximity switch reads as occupied. The transfer track is empty.',
      steps: [
        choose('Read the panel', 'Transfer track: EMPTY. Proximity switch P-3: OCCUPIED. Brakes: OK. What is the fault?', 
          ['Proximity switch P-3 fault', 'Train on the transfer track', 'Lift motor fault', 'Loose chain'], 0,
          'Trust the other sensors: the track is clear.'),
        toggles('Isolate the transfer track', 'Switch OFF Transfer Drive and Sensor Power. Leave Station Controls ON.',
          [sw('Transfer Drive', true, false), sw('Station Controls', true, true), sw('Sensor Power', true, false)], 'Isolate'),
        slider('Sensor clearance', 'Set the P-3 gap into the green zone (3.0-4.0 mm).', 'Sensor gap', 0, 8, 3.0, 4.0, 6.2, ' mm'),
        code('Switch reset', 'Enter: SENSOR, GAP, TEST, RESET.',
          ['SENSOR', 'GAP', 'TEST', 'RESET'], ['TEST', 'RESET', 'SENSOR', 'GAP'])
      ]
    },
    {
      id: 'nemesis-minor-4', rideId: 'nemesis-reborn', severity: 0, title: 'Dispatch button unresponsive',
      brief: 'The station dispatch button no longer starts the train. All sensors read clear.',
      steps: [
        choose('Read the panel', 'Sensors: CLEAR. Brakes: OK. Dispatch button: NO INPUT. What is the fault?', 
          ['Brake failure', 'Dispatch button fault', 'Sensor L-04 fault', 'Lift chain snapped'], 1),
        toggles('Isolate the desk', 'Switch OFF Station Power. Leave Comms ON and Evac Lighting ON.',
          [sw('Station Power', true, false), sw('Comms', true, true), sw('Evac Lighting', false, true)], 'Isolate'),
        bolts('Fit the new button', 'Tighten all four screws on the new dispatch button.', 4),
        code('Desk reset', 'Enter: BUTTON, DESK, TEST, RESET.',
          ['BUTTON', 'DESK', 'TEST', 'RESET'], ['DESK', 'RESET', 'BUTTON', 'TEST'])
      ]
    },
    {
      id: 'nemesis-minor-5', rideId: 'nemesis-reborn', severity: 0, title: 'Excess oil on the lift chain',
      brief: 'The oiler level sensor has tripped. Excess oil is dripping from the lift chain onto the brake run.',
      steps: [
        choose('Read the panel', 'Oiler level: FAULT. Chain tension: OK. Brakes: OK. What is the fault?', 
          ['Lift chain snapped', 'Oil level sensor fault', 'Brake pads worn', 'Restraint jammed'], 1),
        toggles('Isolate the oiler', 'Switch OFF Oiler Pump and Lift Motor. Leave Station Controls ON.',
          [sw('Oiler Pump', true, false), sw('Station Controls', true, true), sw('Lift Motor', true, false)], 'Isolate'),
        slider('Oiler flow', 'Set the oiler flow into the green zone (2.0-3.0 ml per cycle).', 'Oil flow', 0, 6, 2.0, 3.0, 0.8, ' ml'),
        code('Oiler reset', 'Enter: OILER, FLOW, CHAIN, RESET.',
          ['OILER', 'FLOW', 'CHAIN', 'RESET'], ['CHAIN', 'OILER', 'RESET', 'FLOW'])
      ]
    },
    {
      id: 'nemesis-minor-6', rideId: 'nemesis-reborn', severity: 0, title: 'Ride photo camera fault',
      brief: 'The on-ride photo camera is not firing. The ride is held until the camera will not delay the trains.',
      steps: [
        choose('Read the panel', 'Camera: NO SYNC. Ride controls: OK. What is the fault?', 
          ['Camera triggering fault', 'Brake failure', 'Lift motor fault', 'Sensor fault'], 0),
        toggles('Isolate the camera', 'Switch OFF Camera Power. Leave Camera Control ON and Comms ON.',
          [sw('Camera Power', true, false), sw('Camera Control', true, true), sw('Comms', true, true)], 'Isolate'),
        hold('Focus the lens', 'Hold to focus the lens. Release in the green zone (60-70%).', 'Focus', 60, 70),
        code('Camera reset', 'Enter: LENS, FOCUS, CAMERA, RESET.',
          ['LENS', 'FOCUS', 'CAMERA', 'RESET'], ['CAMERA', 'RESET', 'LENS', 'FOCUS'])
      ]
    },
    {
      id: 'nemesis-medium-2', rideId: 'nemesis-reborn', severity: 1, title: 'Train stopped in the station with restraints closed',
      brief: 'A train is stuck at the station with restraints closed. Guests want to get out.',
      steps: [
        choose('First action', 'A train is stuck in the station with restraints closed. What first?', 
          ['Force the restraints open', 'Isolate the station and release restraint pressure', 'Push the train forward', 'Restart the lift at once'], 1,
          'Never force a restraint. Use the hydraulic release.'),
        toggles('Isolate the station', 'Switch OFF Station Power and Traction Power. Leave Comms ON.',
          [sw('Station Power', true, false), sw('Traction Power', true, false), sw('Comms', true, true)], 'Isolate'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (20-30%).', 'Restraint pressure', 20, 30),
        code('Restraint release', 'Enter: RESTRAINT, RELEASE, OPEN, RESET.',
          ['RESTRAINT', 'RELEASE', 'OPEN', 'RESET'], ['OPEN', 'RESET', 'RESTRAINT', 'RELEASE']),
        choose('Guest care', 'The guests are out and unhurt. What next?', 
          ['Send them to the front of the queue', 'Check the restraint lock, log the incident, then test the train', 'Close the park', 'Ignore it'], 1)
      ]
    },
    {
      id: 'nemesis-medium-3', rideId: 'nemesis-reborn', severity: 1, title: 'Lift chain tension fault',
      brief: 'The lift chain tension sensor has tripped. The lift is stopped with no train on it.',
      steps: [
        choose('First action', 'The lift chain tension has tripped. What first?', 
          ['Run the lift at full speed', 'Isolate the lift motor and tension the chain', 'Send a test train', 'Ignore the warning'], 1),
        toggles('Isolate the lift', 'Switch OFF Lift Motor and Traction Power. Leave Station Controls ON.',
          [sw('Lift Motor', true, false), sw('Station Controls', true, true), sw('Traction Power', true, false)], 'Isolate'),
        slider('Chain tension', 'Set chain tension into the green zone (12-14 kN).', 'Chain tension', 8, 20, 12, 14, 9.5, ' kN'),
        code('Lift reset', 'Enter: CHAIN, TENSION, LIFT, RESET.',
          ['CHAIN', 'TENSION', 'LIFT', 'RESET'], ['LIFT', 'RESET', 'CHAIN', 'TENSION']),
        choose('Handback', 'Tension is correct. What next?', 
          ['Reopen immediately', 'Cycle the lift three times empty and check the tension log', 'Send guests at once', 'Turn the lift off'], 1)
      ]
    },
    {
      id: 'nemesis-medium-4', rideId: 'nemesis-reborn', severity: 1, title: 'Brake run 2 not closing',
      brief: 'Brake run 2 is not closing on test. A train is held in the station.',
      steps: [
        choose('First action', 'Brake run 2 will not close. What first?', 
          ['Send a loaded train', 'Isolate the brake system and hold the station', 'Increase the lift speed', 'Reset the restraints'], 1),
        toggles('Isolate the brakes', 'Switch OFF Brake Power and Drive. Turn Holding Brake ON.',
          [sw('Brake Power', true, false), sw('Drive', true, false), sw('Holding Brake', false, true)], 'Isolate'),
        bolts('Tighten the brake bolts', 'Tighten all six bolts on brake run 2.', 6),
        hold('Brake pressure test', 'Hold the test and release in the green zone (50-65%).', 'Brake pressure', 50, 65),
        code('Brake reset', 'Enter: BRAKE, HOLD, TEST, RESET.',
          ['BRAKE', 'HOLD', 'TEST', 'RESET'], ['TEST', 'BRAKE', 'RESET', 'HOLD'])
      ]
    },
    {
      id: 'nemesis-medium-5', rideId: 'nemesis-reborn', severity: 1, title: 'Drive motor overheating',
      brief: 'The drive motor has overheated and shut itself down. A train is held at the station.',
      steps: [
        choose('First action', 'The drive motor has overheated. What first?', 
          ['Force the drive to run', 'Stop the drive and let the motor cool', 'Send a test train', 'Ignore the warning'], 1),
        toggles('Isolate the drive', 'Switch OFF Drive Motor and Traction Power. Turn Cooling Fan ON.',
          [sw('Drive Motor', true, false), sw('Traction Power', true, false), sw('Cooling Fan', false, true)], 'Isolate'),
        hold('Cool the motor', 'Hold the cooling fan until the motor temperature drops into the green zone (30-40%).', 'Motor temperature', 30, 40),
        code('Drive reset', 'Enter: TEMP, COOL, DRIVE, RESET.',
          ['TEMP', 'COOL', 'DRIVE', 'RESET'], ['DRIVE', 'RESET', 'TEMP', 'COOL']),
        choose('Handback', 'The motor is cool again. What next?', 
          ['Reopen immediately', 'Check the motor for damage and run a full test cycle', 'Send guests at once', 'Ignore the fault'], 1)
      ]
    },
    {
      id: 'nemesis-medium-6', rideId: 'nemesis-reborn', severity: 1, title: 'Restraint line pressure low',
      brief: 'The restraint hydraulic line is reading low. Guests cannot board until it is restored.',
      steps: [
        choose('Read the panel', 'Restraint line: LOW. Pump: STOPPED. Accumulator: OK. What is the cause?', 
          ['Restraint pump fault', 'Brake fault', 'Lift chain fault', 'Sensor fault'], 0),
        toggles('Isolate the pumps', 'Switch OFF Restraint Pump and Station Power. Leave Comms ON.',
          [sw('Restraint Pump', true, false), sw('Station Power', true, false), sw('Comms', true, true)], 'Isolate'),
        slider('Restraint pressure', 'Set restraint line pressure into the green zone (35-40 bar).', 'Restraint pressure', 20, 60, 35, 40, 28, ' bar'),
        code('Pump reset', 'Enter: PUMP, PRESSURE, LOCK, RESET.',
          ['PUMP', 'PRESSURE', 'LOCK', 'RESET'], ['LOCK', 'RESET', 'PUMP', 'PRESSURE']),
        choose('Handback', 'Pressure is correct. What must pass before reopening?', 
          ['One lock test', 'A full lock test on every row', 'A guest signature', 'Nothing'], 1)
      ]
    },
    {
      id: 'nemesis-major-2', rideId: 'nemesis-reborn', severity: 2, title: 'Train stopped on the lift hill - guests on board',
      brief: 'A train is stopped near the top of the lift. Guests are on board and held over the pit.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Evacuation harnesses', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the lift', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (25-40%).', 'Restraint pressure', 25, 40),
        code('Evacuation order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['RELEASE', 'EVAC', 'BRAKE', 'HARNESS']),
        choose('Evacuation route', 'How do guests leave the train?', 
          ['Climb down alone', 'With the evacuation team in harnesses, along the walkway', 'Jump over the edge', 'Stay until morning'], 1)
      ]
    },
    {
      id: 'nemesis-major-3', rideId: 'nemesis-reborn', severity: 2, title: 'Two trains stopped on the circuit after an emergency stop',
      brief: 'An emergency stop has left two trains on the circuit. Guests are on board both trains.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Portable lighting', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the circuit', 'Switch OFF Traction Power and Lift Motor. Turn Evac Lighting ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Evac Lighting', false, true)], 'Isolate'),
        hold('Brake line pressure', 'Set brake line pressure into the green zone (30-45%).', 'Brake pressure', 30, 45),
        code('Evacuation order', 'Enter: BRAKE, LIGHT, RELEASE, EVAC.',
          ['BRAKE', 'LIGHT', 'RELEASE', 'EVAC'], ['LIGHT', 'EVAC', 'BRAKE', 'RELEASE']),
        choose('Evacuation order', 'Which train do you evacuate first?', 
          ['The train nearest the station exit, then the second train', 'Both trains at the same time', 'Only one train, then reopen', 'Whichever the guests ask for'], 0,
          'Evacuate one train at a time. Start with the train that has the safest route out.')
      ]
    },
    {
      id: 'nemesis-major-4', rideId: 'nemesis-reborn', severity: 2, title: 'Guest taken ill on the brake run',
      brief: 'A guest is feeling faint on the brake run. The train is stopped and guests are on board.',
      steps: [
        multi('Request resources', 'Select all you need for this incident.', 
          ['Evacuation team', 'First aid team', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the ride', 'Switch OFF Traction Power and Lift Motor. Turn Evac Lighting ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Evac Lighting', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (25-40%).', 'Restraint pressure', 25, 40),
        code('Evacuation order', 'Enter: FIRST AID, LIGHT, RELEASE, EVAC.',
          ['FIRST AID', 'LIGHT', 'RELEASE', 'EVAC'], ['RELEASE', 'EVAC', 'FIRST AID', 'LIGHT']),
        choose('Guest care', 'The first aider is with the guest. What next?', 
          ['Send the guest back to the queue', 'Stay with the guest until medical help takes over, then log the incident', 'Reopen the ride at once', 'Close the park'], 1)
      ]
    },
    {
      id: 'nemesis-major-5', rideId: 'nemesis-reborn', severity: 2, title: 'Tree branch fallen across the track',
      brief: 'A storm has broken a branch across the track on the final turn. No train is on that section.',
      steps: [
        multi('Request resources', 'Select all you need to clear the track.', 
          ['Grounds team', 'Chainsaw and clearing kit', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the circuit', 'Switch OFF Traction Power and Lift Motor. Turn Work Lights ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Work Lights', false, true)], 'Isolate'),
        hold('Clearance check', 'Hold to measure the track clearance. Release in the green zone (70-85%).', 'Track clearance', 70, 85),
        code('Return to service', 'Enter: CLEAR, TRACK, TEST, RESET.',
          ['CLEAR', 'TRACK', 'TEST', 'RESET'], ['TEST', 'RESET', 'CLEAR', 'TRACK']),
        choose('Handback', 'The track is clear. What next?', 
          ['Reopen immediately', 'Walk the whole circuit for damage, then run three test cycles', 'Send a loaded train at once', 'Close the park'], 1)
      ]
    },
    {
      id: 'nemesis-major-6', rideId: 'nemesis-reborn', severity: 2, title: 'Overhead camera mast bent in the wind',
      brief: 'Strong wind has bent the camera mast beside the lift. It leans towards the track.',
      steps: [
        multi('Request resources', 'Select all you need for the repair.', 
          ['Evacuation team', 'Engineering team', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the lift', 'Switch OFF Traction Power and Lift Motor. Leave Comms ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Comms', true, true)], 'Isolate'),
        hold('Mast alignment', 'Hold to raise the mast. Release in the green zone (75-85%).', 'Mast vertical', 75, 85),
        code('Check order', 'Enter: MAST, TRACK, TEST, RESET.',
          ['MAST', 'TRACK', 'TEST', 'RESET'], ['TEST', 'RESET', 'MAST', 'TRACK']),
        choose('Handback', 'The mast is upright. What next?', 
          ['Reopen immediately', 'Check the track clearance, then run three test cycles', 'Send a train at once', 'Ignore it'], 1)
      ]
    },
    {
      id: 'nemesis-critical-2', rideId: 'nemesis-reborn', severity: 3, title: 'Two riders injured in a station collision',
      brief: 'A train rolled back into the station and hit a second train. Two guests are injured. Emergency services are needed now.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the rescue. Ambulance for the injured guests. Police for the serious incident.'),
        toggles('Isolate all power', 'Switch OFF Traction Power and Station Power. Leave Comms ON.',
          [sw('Traction Power', true, false), sw('Station Power', true, false), sw('Comms', true, true)], 'Isolate'),
        hold('Release restraint pressure', 'Set hydraulic pressure into the green zone (20-35%).', 'Hydraulic pressure', 20, 35),
        code('Emergency order', 'Enter: BRAKE, RELEASE, LOCK, RESET.',
          ['BRAKE', 'RELEASE', 'LOCK', 'RESET'], ['RESET', 'LOCK', 'BRAKE', 'RELEASE']),
        choose('Scene control', 'What do you do while the emergency services are on scene?', 
          ['Take over first aid', 'Keep the area clear, confirm the isolation and preserve the scene', 'Film for evidence', 'Leave the park'], 1)
      ]
    },
    {
      id: 'nemesis-critical-3', rideId: 'nemesis-reborn', severity: 3, title: 'Fire in the maintenance building',
      brief: 'Fire has broken out in the maintenance building beside the ride. Guests are in the queue.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the fire. Ambulance for smoke inhalation.'),
        toggles('Isolate the plant', 'Switch OFF Traction Power, Lift Motor and Fuel Valve.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Fuel Valve', true, false)], 'Isolate'),
        code('Evacuation order', 'Enter: ALARM, BRAKE, UNLOCK, EVAC.',
          ['ALARM', 'BRAKE', 'UNLOCK', 'EVAC'], ['UNLOCK', 'EVAC', 'ALARM', 'BRAKE']),
        choose('Fire service handover', 'What do you hand to the fire officer first?', 
          ['Isolation status, guest count and hydrant locations', 'A cup of tea', 'The queue time', 'Nothing'], 0)
      ]
    },
    {
      id: 'nemesis-critical-4', rideId: 'nemesis-reborn', severity: 3, title: 'Structural crack in a lift support column',
      brief: 'A crack has opened in a lift support column. The lift has stopped with a train on it and a guest is hurt.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the rescue. Ambulance for the injured guest. Police for the site closure.'),
        toggles('Isolate the lift', 'Switch OFF Traction Power, Lift Motor and Work Lights.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Work Lights', true, false)], 'Isolate'),
        hold('Restraint pressure', 'Bleed restraint pressure into the green zone (25-40%).', 'Restraint pressure', 25, 40),
        code('Rescue order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['HARNESS', 'BRAKE', 'EVAC', 'RELEASE']),
        choose('After the rescue', 'Guests are safe. What happens to the ride now?', 
          ['Reopen tomorrow', 'It stays closed until a structural engineer signs it off', 'Reopen for one train', 'Open only the front row'], 1)
      ]
    },
    {
      id: 'nemesis-critical-5', rideId: 'nemesis-reborn', severity: 3, title: 'Chain snapped - train released on the lift',
      brief: 'The lift chain has snapped. The anti-rollback failed and a train slid back to the station. Guests are injured.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the lift. Ambulance for the injured guests. Police for the investigation.'),
        toggles('Isolate all power', 'Switch OFF Traction Power, Lift Motor and Brake Power.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Brake Power', true, false)], 'Isolate'),
        hold('Release restraint pressure', 'Set hydraulic pressure into the green zone (20-35%).', 'Hydraulic pressure', 20, 35),
        code('Emergency reset', 'Enter: BRAKE, CHAIN, RELEASE, RESET.',
          ['BRAKE', 'CHAIN', 'RELEASE', 'RESET'], ['RELEASE', 'BRAKE', 'RESET', 'CHAIN']),
        choose('Handover', 'What does the police officer need from you first?', 
          ['Isolation confirmed, guest numbers and the fault log', 'The ride timetable', 'A coffee', 'The queue time'], 0)
      ]
    },
    {
      id: 'nemesis-critical-6', rideId: 'nemesis-reborn', severity: 3, title: 'Restraint lock failed - guest thrown against the bodywork',
      brief: 'A restraint lock opened on the first drop. A guest has hit the bodywork and is seriously hurt.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the rescue. Ambulance for the injured guest. Police for the serious incident.'),
        toggles('Isolate the ride', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Restraint pressure', 'Set hydraulic pressure into the green zone (25-40%).', 'Hydraulic pressure', 25, 40),
        code('Rescue order', 'Enter: BRAKE, LIFT, SENSOR, START.',
          ['BRAKE', 'LIFT', 'SENSOR', 'START'], ['START', 'SENSOR', 'BRAKE', 'LIFT']),
        choose('After the rescue', 'What do you do with the restraint?', 
          ['Reset it and reopen', 'Keep it locked as evidence for the investigation', 'Throw it away', 'Send it to the shop'], 1)
      ]
    },

    /* ---------------- THE SMILER ---------------- */
    {
      id: 'smiler-minor-2', rideId: 'the-smiler', severity: 0, title: 'Marmaliser effect fault',
      brief: 'The yellow Marmaliser structure is not firing its effects. The ride is held while the show is checked.',
      steps: [
        choose('Read the panel', 'Marmaliser nozzles: FAULT. Ride controls: OK. What is the fault?', 
          ['Nozzle valve fault', 'Brake failure', 'Chain fault', 'Wheel bearing failure'], 0),
        toggles('Isolate the effects', 'Switch OFF Nozzle Pump and Effect Control. Leave Comms ON.',
          [sw('Nozzle Pump', true, false), sw('Effect Control', true, false), sw('Comms', true, true)], 'Isolate'),
        slider('Nozzle pressure', 'Set nozzle pressure into the green zone (4.0-5.0 bar).', 'Nozzle pressure', 0, 10, 4.0, 5.0, 2.6, ' bar'),
        code('Effect reset', 'Enter: NOZZLE, PUMP, EFFECT, RESET.',
          ['NOZZLE', 'PUMP', 'EFFECT', 'RESET'], ['EFFECT', 'RESET', 'NOZZLE', 'PUMP'])
      ]
    },
    {
      id: 'smiler-minor-3', rideId: 'the-smiler', severity: 0, title: 'Inversion light unit out',
      brief: 'A light unit on the second inversion has failed its test. The ride is held.',
      steps: [
        choose('Read the panel', 'Light unit 7: NO OUTPUT. Light bus: OK. Brakes: OK. What is the fault?', 
          ['Light unit fault', 'Brake failure', 'Chain fault', 'Sensor fault'], 0),
        toggles('Isolate the light circuit', 'Switch OFF Light Circuit B and Station Power. Leave Comms ON.',
          [sw('Light Circuit B', true, false), sw('Station Power', true, false), sw('Comms', true, true)], 'Isolate'),
        bolts('Fit the new light unit', 'Tighten all four bolts on the light unit.', 4),
        code('Light reset', 'Enter: LIGHT, BUS, TEST, RESET.',
          ['LIGHT', 'BUS', 'TEST', 'RESET'], ['TEST', 'RESET', 'LIGHT', 'BUS'])
      ]
    },
    {
      id: 'smiler-minor-4', rideId: 'the-smiler', severity: 0, title: 'Lift motor temperature warning',
      brief: 'The lift motor is running hot. The ride is held at the station.',
      steps: [
        choose('Read the panel', 'Lift motor: 101 C. Cooling fan: OFFLINE. Chain: OK. What is the fault?', 
          ['Cooling fan fault', 'Chain fault', 'Brake fault', 'Wheel flat spot'], 0),
        toggles('Isolate the lift', 'Switch OFF Lift Motor and Traction Power. Leave Station Controls ON.',
          [sw('Lift Motor', true, false), sw('Station Controls', true, true), sw('Traction Power', true, false)], 'Isolate'),
        hold('Cool the motor', 'Hold the cooling fan until the motor temperature is in the green zone (30-40%).', 'Motor temperature', 30, 40),
        code('Lift reset', 'Enter: FAN, TEMP, LIFT, RESET.',
          ['FAN', 'TEMP', 'LIFT', 'RESET'], ['LIFT', 'RESET', 'FAN', 'TEMP'])
      ]
    },
    {
      id: 'smiler-minor-5', rideId: 'the-smiler', severity: 0, title: 'Restraint seat sensor error',
      brief: 'Seat 6 is not reporting a locked status. The train is held in the station.',
      steps: [
        choose('Read the panel', 'Seat 6 lock: NO SIGNAL. All other seats: LOCKED. What is the fault?', 
          ['Seat 6 restraint sensor', 'Brake fault', 'Chain fault', 'Lift fault'], 0),
        toggles('Isolate the station', 'Switch OFF Station Power and Restraint Bus. Leave Comms ON.',
          [sw('Station Power', true, false), sw('Comms', true, true), sw('Restraint Bus', true, false)], 'Isolate'),
        bolts('Refit the sensor', 'Tighten all five bolts on the seat 6 sensor.', 5),
        code('Restraint reset', 'Enter: SEAT 6, SENSOR, LOCK, RESET.',
          ['SEAT 6', 'SENSOR', 'LOCK', 'RESET'], ['LOCK', 'RESET', 'SEAT 6', 'SENSOR'])
      ]
    },
    {
      id: 'smiler-minor-6', rideId: 'the-smiler', severity: 0, title: 'Brake fin crack found',
      brief: 'A small crack has been found in a brake fin. The ride is held until the fin is replaced.',
      steps: [
        choose('First action', 'A crack has been found in a brake fin. What first?', 
          ['Ignore it and run the ride', 'Isolate the brake system and replace the fin', 'Run a test train', 'Reset the sensors'], 1),
        toggles('Isolate the brakes', 'Switch OFF Brake Control and Traction Power. Leave Comms ON.',
          [sw('Brake Control', true, false), sw('Traction Power', true, false), sw('Comms', true, true)], 'Isolate'),
        bolts('Fit the new fin', 'Tighten all four bolts on the new brake fin.', 4),
        code('Brake reset', 'Enter: FIN, BRAKE, TEST, RESET.',
          ['FIN', 'BRAKE', 'TEST', 'RESET'], ['TEST', 'RESET', 'FIN', 'BRAKE'])
      ]
    },
    {
      id: 'smiler-medium-2', rideId: 'the-smiler', severity: 1, title: 'Lift chain fault',
      brief: 'The lift chain has stopped and a train is held at the bottom of the lift with guests on board.',
      steps: [
        choose('First action', 'The lift chain has stopped. What first?',
          ['Restart the lift at once', 'Isolate the chain drive and hold the train', 'Tell guests to jump out', 'Release restraints on the track'], 1),
        toggles('Isolate the lift', 'Switch OFF Chain Drive and Traction Power. Turn Lift Brakes ON.',
          [sw('Chain Drive', true, false), sw('Traction Power', true, false), sw('Lift Brakes', false, true)], 'Isolate'),
        slider('Chain tension', 'Set chain tension into the green zone (10-12 kN).', 'Chain tension', 6, 16, 10, 12, 14.5, ' kN'),
        code('Lift reset', 'Enter: CHAIN, LIFT, TEST, RESET.',
          ['CHAIN', 'LIFT', 'TEST', 'RESET'], ['LIFT', 'RESET', 'CHAIN', 'TEST']),
        choose('Handback', 'What must pass before the ride reopens?',
          ['One test cycle', 'Three test cycles up the lift chain', 'The queue has gone', 'Guests clap'], 1)
      ]
    },
    {
      id: 'smiler-medium-3', rideId: 'the-smiler', severity: 1, title: 'Block zone fault - two trains held',
      brief: 'A block zone sensor has failed and two trains are held: one at the station and one on the brake run.',
      steps: [
        choose('First action', 'Two trains are held by a block zone fault. What first?', 
          ['Release both trains at once', 'Isolate the block system and clear the sensors', 'Push the trains forward', 'Restart the ride'], 1),
        toggles('Isolate the block system', 'Switch OFF Block Control and Traction Power. Leave Comms ON.',
          [sw('Block Control', true, false), sw('Traction Power', true, false), sw('Comms', true, true)], 'Isolate'),
        hold('Clear the sensors', 'Hold to clear the block sensors. Release in the green zone (50-65%).', 'Sensor clear', 50, 65),
        code('Block reset', 'Enter: BLOCK, SENSOR, TEST, RESET.',
          ['BLOCK', 'SENSOR', 'TEST', 'RESET'], ['SENSOR', 'RESET', 'BLOCK', 'TEST']),
        choose('Handback', 'The block system is clear. What next?', 
          ['Reopen immediately', 'Return the trains one at a time to the station, then run test cycles', 'Release both trains together', 'Close the ride for the day'], 1)
      ]
    },
    {
      id: 'smiler-medium-4', rideId: 'the-smiler', severity: 1, title: 'Hydraulic pressure low on the brake run',
      brief: 'The brake run hydraulic pressure is low. The ride is held at the station.',
      steps: [
        choose('Read the panel', 'Brake line: LOW. Pump: STOPPED. Accumulator: OK. What is the cause?', 
          ['Brake pump fault', 'Chain fault', 'Wheel damage', 'Sensor fault'], 0),
        toggles('Isolate the brakes', 'Switch OFF Brake Pump and Traction Power. Leave Comms ON.',
          [sw('Brake Pump', true, false), sw('Traction Power', true, false), sw('Comms', true, true)], 'Isolate'),
        slider('Brake pressure', 'Set brake line pressure into the green zone (45-55 bar).', 'Brake pressure', 20, 80, 45, 55, 38, ' bar'),
        code('Brake reset', 'Enter: BRAKE, PUMP, TEST, RESET.',
          ['BRAKE', 'PUMP', 'TEST', 'RESET'], ['TEST', 'RESET', 'BRAKE', 'PUMP']),
        choose('Handback', 'Pressure is correct. What next?', 
          ['Reopen immediately', 'Run the brakes on three test cycles and check the log', 'Send a loaded train at once', 'Ignore the fault'], 1)
      ]
    },
    {
      id: 'smiler-medium-5', rideId: 'the-smiler', severity: 1, title: 'Faulty sensor reads a phantom train',
      brief: 'A sensor in the second inversion reads as occupied, but no train is there. The ride is held.',
      steps: [
        choose('Read the panel', 'Camera: NO TRAIN. Block sensor 12: OCCUPIED. Trains: 2, both in the station. What is the fault?', 
          ['Block sensor 12 fault', 'Train missing', 'Brake failure', 'Chain failure'], 0,
          'Camera shows the block is empty.'),
        toggles('Isolate the sensors', 'Switch OFF Block Control and Sensor Bus. Leave Comms ON.',
          [sw('Block Control', true, false), sw('Sensor Bus', true, false), sw('Comms', true, true)], 'Isolate'),
        bolts('Refit the sensor', 'Tighten all four bolts on block sensor 12.', 4),
        code('Sensor reset', 'Enter: SENSOR, BLOCK, TEST, RESET.',
          ['SENSOR', 'BLOCK', 'TEST', 'RESET'], ['BLOCK', 'RESET', 'SENSOR', 'TEST']),
        choose('Handback', 'The sensor reads clear. What next?', 
          ['Reopen immediately', 'Run three test cycles and watch the camera on that block', 'Ignore it', 'Send a loaded train at once'], 1)
      ]
    },
    {
      id: 'smiler-medium-6', rideId: 'the-smiler', severity: 1, title: 'Station door interlock fault',
      brief: 'The station door interlock has tripped and the rides is held.',
      steps: [
        choose('First action', 'The station door interlock has tripped. What first?', 
          ['Force the door open', 'Isolate the station and reset the interlock', 'Start the lift', 'Tell guests to leave'], 1),
        toggles('Isolate the station', 'Switch OFF Station Power and Door Control. Leave Comms ON.',
          [sw('Station Power', true, false), sw('Door Control', true, false), sw('Comms', true, true)], 'Isolate'),
        hold('Door sensor', 'Hold to test the door sensor. Release in the green zone (60-75%).', 'Sensor test', 60, 75),
        code('Door reset', 'Enter: DOOR, INTERLOCK, TEST, RESET.',
          ['DOOR', 'INTERLOCK', 'TEST', 'RESET'], ['INTERLOCK', 'RESET', 'DOOR', 'TEST']),
        choose('Handback', 'The interlock holds on test. What next?', 
          ['Reopen immediately', 'Run three test cycles and log the result', 'Send a loaded train at once', 'Close the ride for the day'], 1)
      ]
    },
    {
      id: 'smiler-major-2', rideId: 'the-smiler', severity: 2, title: 'Train stalled in an inversion at the top',
      brief: 'A train is stalled at the top of the first inversion. Guests are upside-down and on board.',
      steps: [
        multi('Request resources', 'Select all you need for the rescue.', 
          ['Height rescue team', 'Evacuation harnesses', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the ride', 'Switch OFF Traction Power and Chain Drive. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Chain Drive', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (30-45%).', 'Restraint pressure', 30, 45),
        code('Evacuation order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['EVAC', 'BRAKE', 'RELEASE', 'HARNESS']),
        choose('Guest evacuation', 'How do guests leave the train?', 
          ['Unclip themselves', 'Rescue team fits harnesses and lowers them one at a time', 'Slide down the track alone', 'Wait until morning'], 1)
      ]
    },
    {
      id: 'smiler-major-3', rideId: 'the-smiler', severity: 2, title: 'Train stalled in the batwing',
      brief: 'A train is stalled in the batwing element. Guests are on board and upset.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Height rescue team', 'Evacuation harnesses', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the ride', 'Switch OFF Traction Power and Chain Drive. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Chain Drive', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Set hydraulic pressure into the green zone (30-45%).', 'Hydraulic pressure', 30, 45),
        code('Evacuation order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['RELEASE', 'EVAC', 'BRAKE', 'HARNESS']),
        choose('Evacuation route', 'How do guests leave the train?', 
          ['Walk along the track alone', 'With the rescue team in harnesses along the marked walkway', 'Jump down from the train', 'Wait for the chain to restart'], 1)
      ]
    },
    {
      id: 'smiler-major-4', rideId: 'the-smiler', severity: 2, title: 'Train stopped between the lift and the first inversion',
      brief: 'A train is stopped in the block between the lift and the first inversion. Guests are on board and secured.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Portable lighting', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Secure the block', 'Switch OFF Traction Power and Chain Drive. Turn Evac Lighting ON.',
          [sw('Traction Power', true, false), sw('Chain Drive', true, false), sw('Evac Lighting', false, true)], 'Secure block'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (30-45%).', 'Restraint pressure', 30, 45),
        code('Evacuation order', 'Enter: LIGHT, BRAKE, RELEASE, EVAC.',
          ['LIGHT', 'BRAKE', 'RELEASE', 'EVAC'], ['BRAKE', 'EVAC', 'LIGHT', 'RELEASE']),
        choose('Evacuation route', 'How do guests leave the train?', 
          ['Walk along the track alone', 'Walk with the evacuation team along the lit walkway', 'Jump into the trees', 'Stay seated'], 1)
      ]
    },
    {
      id: 'smiler-major-5', rideId: 'the-smiler', severity: 2, title: 'Show smoke effect stuck running',
      brief: 'The show smoke effect has jammed on and smoke is clouding the lift area. Guests are on board.',
      steps: [
        multi('Request resources', 'Select all you need for this incident.', 
          ['Fire & Rescue', 'Evacuation team', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the effects', 'Switch OFF Smoke Pump, Effect Control and Traction Power.',
          [sw('Smoke Pump', true, false), sw('Effect Control', true, false), sw('Traction Power', true, false)], 'Isolate'),
        hold('Release restraint pressure', 'Set hydraulic pressure into the green zone (30-45%).', 'Hydraulic pressure', 30, 45),
        code('Evacuation order', 'Enter: BRAKE, RELEASE, EVAC, RESET.',
          ['BRAKE', 'RELEASE', 'EVAC', 'RESET'], ['EVAC', 'BRAKE', 'RESET', 'RELEASE']),
        choose('After the evacuation', 'The smoke clears. What now?', 
          ['Reopen the ride', 'Keep the ride closed, check the smoke system and log the incident', 'Just refill the smoke fluid', 'Open only the front row'], 1)
      ]
    },
    {
      id: 'smiler-major-6', rideId: 'the-smiler', severity: 2, title: 'Training run stopped on the brake run',
      brief: 'A training fault has stopped a loaded train on the brake run. The riders are trainee staff.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Portable lighting', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the brakes', 'Switch OFF Brake Control and Traction Power. Turn Evac Lighting ON.',
          [sw('Brake Control', true, false), sw('Traction Power', true, false), sw('Evac Lighting', false, true)], 'Isolate'),
        hold('Brake pressure', 'Set brake pressure into the green zone (35-50%).', 'Brake pressure', 35, 50),
        code('Evacuation order', 'Enter: BRAKE, RELEASE, EVAC, RESET.',
          ['BRAKE', 'RELEASE', 'EVAC', 'RESET'], ['RELEASE', 'EVAC', 'BRAKE', 'RESET']),
        choose('After the evacuation', 'Everyone is off. What next?', 
          ['Reopen immediately', 'Debrief the trainees and log the stuck station', 'Tell them they passed', 'Ignore it'], 1)
      ]
    },
    {
      id: 'smiler-critical-2', rideId: 'the-smiler', severity: 3, title: 'Train stuck upside-down at the top of the lift - guest unconscious',
      brief: 'A train is stuck upside-down near the top of the lift. A guest has fainted. Fire & Rescue and the Ambulance are needed now.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the height rescue. Ambulance for the unconscious guest.'),
        toggles('Isolate the ride', 'Switch OFF Traction Power and Chain Drive. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Chain Drive', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (25-40%).', 'Restraint pressure', 25, 40),
        code('Rescue order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['HARNESS', 'RELEASE', 'EVAC', 'BRAKE']),
        choose('Handover', 'What do you hand the incident commander first?', 
          ['Isolation status, guest count and the train position', 'A coffee', 'The queue time', 'The photo prints'], 0)
      ]
    },
    {
      id: 'smiler-critical-3', rideId: 'the-smiler', severity: 3, title: 'Fire in the lift motor house',
      brief: 'Fire has broken out in the lift motor house. Guests are on a train on the lift.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the fire. Ambulance for smoke inhalation.'),
        toggles('Isolate the plant', 'Switch OFF Traction Power, Lift Motor and Fuel Valve.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Fuel Valve', true, false)], 'Isolate'),
        code('Evacuation order', 'Enter: ALARM, BRAKE, UNLOCK, EVAC.',
          ['ALARM', 'BRAKE', 'UNLOCK', 'EVAC'], ['UNLOCK', 'EVAC', 'ALARM', 'BRAKE']),
        choose('Fire service handover', 'What do you tell the fire officer first?', 
          ['Isolation status, guest count and hydrant locations', 'A cup of tea', 'The queue time', 'Nothing'], 0)
      ]
    },
    {
      id: 'smiler-critical-4', rideId: 'the-smiler', severity: 3, title: 'Collision with a barrier on the brake run',
      brief: 'A train has struck a barrier on the brake run at speed. Several guests are injured. Emergency services are needed.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the rescue. Ambulance for the injured guests. Police for the collision.'),
        toggles('Isolate all power', 'Switch OFF Traction Power and Chain Drive. Leave Comms ON.',
          [sw('Traction Power', true, false), sw('Chain Drive', true, false), sw('Comms', true, true)], 'Isolate'),
        hold('Release brake pressure', 'Set brake pressure into the green zone (20-35%).', 'Brake pressure', 20, 35),
        code('Emergency order', 'Enter: BRAKE, RELEASE, LOCK, RESET.',
          ['BRAKE', 'RELEASE', 'LOCK', 'RESET'], ['RELEASE', 'LOCK', 'BRAKE', 'RESET']),
        choose('Scene control', 'What do you do while the emergency services are on scene?', 
          ['Take over the triage', 'Confirm the isolation and preserve the scene', 'Film the scene', 'Go home'], 1)
      ]
    },
    {
      id: 'smiler-critical-5', rideId: 'the-smiler', severity: 3, title: 'Rider struck by a piece of track during a test run',
      brief: 'A track piece has come loose during a test run and struck a rider. The rider is seriously hurt.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the track. Ambulance for the injured rider. Police for the incident.'),
        toggles('Isolate the ride', 'Switch OFF Traction Power, Chain Drive and Chain Brake.',
          [sw('Traction Power', true, false), sw('Chain Drive', true, false), sw('Chain Brake', true, false)], 'Isolate'),
        hold('Restraint pressure', 'Set hydraulic pressure into the green zone (20-35%).', 'Hydraulic pressure', 20, 35),
        code('Rescue order', 'Enter: BRAKE, TRACK, RELEASE, RESET.',
          ['BRAKE', 'TRACK', 'RELEASE', 'RESET'], ['TRACK', 'RESET', 'BRAKE', 'RELEASE']),
        choose('After the rescue', 'What happens to the track piece?', 
          ['Keep it as evidence for the investigation', 'Refit it and reopen', 'Throw it away', 'Send it to the shop'], 0)
      ]
    },
    {
      id: 'smiler-critical-6', rideId: 'the-smiler', severity: 3, title: 'Guest falls from the station platform',
      brief: 'A guest has fallen from the station platform onto the track as a train was moving in. The guest is hurt.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the rescue. Ambulance for the injured guest.'),
        toggles('Isolate all power', 'Switch OFF Traction Power and Station Power. Turn Tunnel Lights ON.',
          [sw('Traction Power', true, false), sw('Station Power', true, false), sw('Tunnel Lights', false, true)], 'Isolate'),
        hold('Release brake pressure', 'Set brake pressure into the green zone (20-35%).', 'Brake pressure', 20, 35),
        code('Emergency order', 'Enter: LIGHTS, BRAKE, RELEASE, RESET.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'RESET'], ['RELEASE', 'LIGHTS', 'RESET', 'BRAKE']),
        choose('Handover', 'What do you hand the incident commander first?', 
          ['Isolation status, guest count and the station layout', 'A coffee', 'The timetable', 'Nothing'], 0)
      ]
    },

    /* ---------------- OBLIVION ---------------- */
    {
      id: 'oblivion-minor-2', rideId: 'oblivion', severity: 0, title: 'Tunnel lights fault',
      brief: 'The tunnel lights will not turn on and the ride is held.',
      steps: [
        choose('Read the panel', 'Tunnel lights: NO OUTPUT. Brakes: OK. Drive: OK. What is the fault?', 
          ['Tunnel light circuit fault', 'Brake failure', 'Wheel flat spot', 'Lift chain stretch'], 0),
        toggles('Isolate the lights', 'Switch OFF Tunnel Light Circuit and Station Power. Leave Comms ON.',
          [sw('Tunnel Light Circuit', true, false), sw('Station Power', true, false), sw('Comms', true, true)], 'Isolate'),
        bolts('Fit the new light unit', 'Tighten all four bolts on the tunnel light unit.', 4),
        code('Light reset', 'Enter: LIGHTS, TUNNEL, TEST, RESET.',
          ['LIGHTS', 'TUNNEL', 'TEST', 'RESET'], ['TUNNEL', 'RESET', 'LIGHTS', 'TEST'])
      ]
    },
    {
      id: 'oblivion-minor-3', rideId: 'oblivion', severity: 0, title: 'Dispatch gate sensor fault',
      brief: 'The dispatch gate sensor reads blocked, but the gate is clear. The train is held at the station.',
      steps: [
        choose('Read the panel', 'Dispatch gate: CLEAR. Gate sensor: BLOCKED. Brakes: OK. What is the fault?', 
          ['Gate sensor fault', 'Gate is blocked', 'Brake fault', 'Lift fault'], 0,
          'The camera shows the gate is clear.'),
        toggles('Isolate the station', 'Switch OFF Station Power and Gate Control. Leave Comms ON.',
          [sw('Station Power', true, false), sw('Gate Control', true, false), sw('Comms', true, true)], 'Isolate'),
        slider('Sensor gap', 'Set the gate sensor gap into the green zone (2.5-3.5 mm).', 'Sensor gap', 0, 6, 2.5, 3.5, 4.8, ' mm'),
        code('Gate reset', 'Enter: GATE, SENSOR, TEST, RESET.',
          ['GATE', 'SENSOR', 'TEST', 'RESET'], ['TEST', 'RESET', 'GATE', 'SENSOR'])
      ]
    },
    {
      id: 'oblivion-minor-4', rideId: 'oblivion', severity: 0, title: 'Restraint seat sensor error',
      brief: 'Seat 2 is not reporting a locked status. The train is held in the station.',
      steps: [
        choose('Read the panel', 'Seat 2 lock: NO SIGNAL. Other seats: LOCKED. What is the fault?', 
          ['Seat 2 restraint sensor', 'Brake fault', 'Wheel fault', 'Lift fault'], 0),
        toggles('Isolate the station', 'Switch OFF Station Power and Restraint Bus. Leave Comms ON.',
          [sw('Station Power', true, false), sw('Comms', true, true), sw('Restraint Bus', true, false)], 'Isolate'),
        bolts('Refit the sensor', 'Tighten all four bolts on the seat 2 sensor.', 4),
        code('Restraint reset', 'Enter: SEAT 2, SENSOR, LOCK, RESET.',
          ['SEAT 2', 'SENSOR', 'LOCK', 'RESET'], ['LOCK', 'RESET', 'SEAT 2', 'SENSOR'])
      ]
    },
    {
      id: 'oblivion-minor-5', rideId: 'oblivion', severity: 0, title: 'Brake compressor oil low',
      brief: 'The brake compressor oil level is low and the compressor will not start.',
      steps: [
        choose('Read the panel', 'Compressor oil: LOW. Brake line: OK. Accumulator: OK. What is the fault?', 
          ['Compressor oil fault', 'Brake line fault', 'Wheel flat spot', 'Sensor fault'], 0),
        toggles('Isolate the compressor', 'Switch OFF Brake Compressor and Brake Control. Leave Station Controls ON.',
          [sw('Brake Compressor', true, false), sw('Station Controls', true, true), sw('Brake Control', true, false)], 'Isolate'),
        slider('Oil level', 'Set the compressor oil level into the green zone (4.0-5.0 L).', 'Oil level', 0, 8, 4.0, 5.0, 2.2, ' L'),
        code('Compressor reset', 'Enter: OIL, COMPRESSOR, TEST, RESET.',
          ['OIL', 'COMPRESSOR', 'TEST', 'RESET'], ['TEST', 'RESET', 'OIL', 'COMPRESSOR'])
      ]
    },
    {
      id: 'oblivion-minor-6', rideId: 'oblivion', severity: 0, title: 'Train sensor misread at the station',
      brief: 'A train sensor reads the station as occupied, but the station is empty. The ride is held.',
      steps: [
        choose('Read the panel', 'Camera: STATION EMPTY. Train sensor 1: OCCUPIED. What is the fault?', 
          ['Train sensor 1 fault', 'Train in the station', 'Brake failure', 'Lift fault'], 0),
        toggles('Isolate the sensors', 'Switch OFF Sensor Bus and Station Power. Leave Comms ON.',
          [sw('Sensor Bus', true, false), sw('Station Power', true, false), sw('Comms', true, true)], 'Isolate'),
        bolts('Refit the sensor', 'Tighten all four bolts on train sensor 1.', 4),
        code('Sensor reset', 'Enter: SENSOR, STATION, TEST, RESET.',
          ['SENSOR', 'STATION', 'TEST', 'RESET'], ['STATION', 'RESET', 'SENSOR', 'TEST'])
      ]
    },
    {
      id: 'oblivion-medium-2', rideId: 'oblivion', severity: 1, title: 'Lift drive fault',
      brief: 'The lift drive has tripped and will not start. A train is held at the station.',
      steps: [
        choose('First action', 'The lift drive has tripped. What first?', 
          ['Force the lift to start', 'Isolate the lift drive and check it', 'Send a test train', 'Release the restraints'], 1),
        toggles('Isolate the lift', 'Switch OFF Lift Motor and Traction Power. Leave Station Controls ON.',
          [sw('Lift Motor', true, false), sw('Station Controls', true, true), sw('Traction Power', true, false)], 'Isolate'),
        slider('Drive current', 'Set the lift drive current into the green zone (18-22 A).', 'Drive current', 10, 30, 18, 22, 27, ' A'),
        code('Lift reset', 'Enter: LIFT, DRIVE, TEST, RESET.',
          ['LIFT', 'DRIVE', 'TEST', 'RESET'], ['DRIVE', 'RESET', 'LIFT', 'TEST']),
        choose('Handback', 'What must pass before the ride reopens?', 
          ['One test cycle', 'Three test cycles with a full train', 'The queue has gone', 'Nothing'], 1)
      ]
    },
    {
      id: 'oblivion-medium-3', rideId: 'oblivion', severity: 1, title: 'Anti-rollback not releasing',
      brief: 'The anti-rollback device did not release on the lift. The ride is held.',
      steps: [
        choose('First action', 'The anti-rollback did not release. What first?', 
          ['Send a loaded train', 'Isolate the lift and reset the anti-rollback', 'Increase the lift speed', 'Ignore the warning'], 1),
        toggles('Isolate the lift', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Anti-rollback release', 'Hold to release the device. Release in the green zone (45-60%).', 'Release travel', 45, 60),
        code('Lift reset', 'Enter: ROLLBACK, BRAKE, TEST, RESET.',
          ['ROLLBACK', 'BRAKE', 'TEST', 'RESET'], ['TEST', 'RESET', 'ROLLBACK', 'BRAKE']),
        choose('Handback', 'The device releases on test. What next?', 
          ['Reopen immediately', 'Run a full test cycle and log the result', 'Send guests at once', 'Ignore it'], 1)
      ]
    },
    {
      id: 'oblivion-medium-4', rideId: 'oblivion', severity: 1, title: 'Brake test failed',
      brief: 'The automatic brake test failed on the brake run. A train is held at the station.',
      steps: [
        choose('First action', 'The brake test has failed. What first?', 
          ['Send a loaded train', 'Isolate the brakes and hold the station', 'Increase the lift speed', 'Reset the restraints'], 1),
        toggles('Isolate the brakes', 'Switch OFF Brake Power and Drive. Turn Holding Brake ON.',
          [sw('Brake Power', true, false), sw('Drive', true, false), sw('Holding Brake', false, true)], 'Isolate'),
        bolts('Tighten the brake bolts', 'Tighten all four bolts on the brake run.', 4),
        slider('Brake pressure', 'Set brake pressure into the green zone (50-60 bar).', 'Brake pressure', 0, 100, 50, 60, 42, ' bar'),
        code('Brake reset', 'Enter: BRAKE, HOLD, TEST, RESET.',
          ['BRAKE', 'HOLD', 'TEST', 'RESET'], ['TEST', 'BRAKE', 'RESET', 'HOLD'])
      ]
    },
    {
      id: 'oblivion-medium-5', rideId: 'oblivion', severity: 1, title: 'Train stalled on the lift hill',
      brief: 'A train has stopped on the lift hill. Guests are on board and calm.',
      steps: [
        choose('First action', 'A loaded train is stalled on the lift. What first?', 
          ['Tell guests to climb down', 'Isolate the lift and secure the train', 'Restart the lift at once', 'Release the restraints'], 1),
        toggles('Isolate the lift', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Lift pressure', 'Bleed the lift line into the green zone (40-55%).', 'Line pressure', 40, 55),
        code('Lift reset', 'Enter: BRAKE, SENSOR, LIFT, START.',
          ['BRAKE', 'SENSOR', 'LIFT', 'START'], ['LIFT', 'START', 'BRAKE', 'SENSOR']),
        choose('Handback', 'What confirms the ride is safe to reopen?', 
          ['Guests look calm', 'Brakes hold, sensors read clear and a test cycle passes', 'The train is empty', 'The lift is warm'], 1)
      ]
    },
    {
      id: 'oblivion-medium-6', rideId: 'oblivion', severity: 1, title: 'Station power dip',
      brief: 'The station lost mains power and switched to backup. Trains are held on the brake run.',
      steps: [
        choose('First action', 'Mains power has dropped. What first?', 
          ['Start the backup generator', 'Tell guests to leave', 'Restart the lift', 'Open the restraints'], 0),
        toggles('Switch to backup', 'Switch OFF Utility Power. Turn Generator ON. Leave Comms ON.',
          [sw('Utility Power', true, false), sw('Generator', false, true), sw('Comms', true, true)], 'Switch to backup'),
        slider('Generator frequency', 'Set the generator frequency into the green zone (49.8-50.2 Hz).', 'Frequency', 48, 52, 49.8, 50.2, 48.6, ' Hz'),
        code('Station reset', 'Enter: POWER, GEN, TEST, RESET.',
          ['POWER', 'GEN', 'TEST', 'RESET'], ['GEN', 'RESET', 'POWER', 'TEST']),
        choose('Handback', 'The station is stable. What next?', 
          ['Reopen immediately', 'Run a full test cycle and check the backup log', 'Switch the generator off', 'Send guests home'], 1)
      ]
    },
    {
      id: 'oblivion-major-2', rideId: 'oblivion', severity: 2, title: 'Train stuck on the lift before the drop',
      brief: 'A train is stuck on the lift just before the drop. Guests are on board and looking down into the tunnel.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Evacuation harnesses', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the lift', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (25-40%).', 'Restraint pressure', 25, 40),
        code('Evacuation order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['EVAC', 'BRAKE', 'RELEASE', 'HARNESS']),
        choose('Evacuation route', 'How do guests leave the lift?', 
          ['Climb down the lift structure alone', 'With the evacuation team in harnesses, along the walkway', 'Slide down the drop', 'Stay seated'], 1)
      ]
    },
    {
      id: 'oblivion-major-3', rideId: 'oblivion', severity: 2, title: 'Two trains stuck in the tunnel',
      brief: 'Two trains are stuck in the tunnel after the drop. Guests are on board and the tunnel is dark.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Portable tunnel lighting', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Secure the tunnel', 'Switch OFF Traction Power and Brake Power. Turn Tunnel Lights ON.',
          [sw('Traction Power', true, false), sw('Brake Power', true, false), sw('Tunnel Lights', false, true)], 'Secure tunnel'),
        hold('Brake pressure', 'Bleed brake pressure into the green zone (35-50%).', 'Brake pressure', 35, 50),
        code('Evacuation order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['BRAKE', 'EVAC', 'LIGHTS', 'RELEASE']),
        choose('Evacuation route', 'How should guests walk out?', 
          ['Along the lit walkway with the evacuation team', 'Along the track alone', 'Through the tunnel doors alone', 'Stay in the train'], 0)
      ]
    },
    {
      id: 'oblivion-major-4', rideId: 'oblivion', severity: 2, title: 'Hydraulic leak in the tunnel',
      brief: 'Hydraulic fluid is leaking in the tunnel and a train is stopped beside it. Guests are on board.',
      steps: [
        multi('Request resources', 'Select all you need for this incident.', 
          ['Evacuation team', 'Spill kit and tunnel lighting', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the hydraulics', 'Switch OFF Brake Power, Drive and Hydraulic Pump. Turn Tunnel Lights ON.',
          [sw('Brake Power', true, false), sw('Drive', true, false), sw('Hydraulic Pump', true, false), sw('Tunnel Lights', false, true)], 'Isolate'),
        hold('Release brake pressure', 'Bleed brake pressure into the green zone (20-35%).', 'Brake pressure', 20, 35),
        code('Evacuation order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['LIGHTS', 'EVAC', 'BRAKE', 'RELEASE']),
        choose('Clean-up', 'What do you do about the leak?', 
          ['Ignore it', 'Keep the area clear, use the spill kit and log it', 'Wash it into the drain', 'Wipe it with a guest towel'], 1)
      ]
    },
    {
      id: 'oblivion-major-5', rideId: 'oblivion', severity: 2, title: 'Guest taken ill on the lift hill',
      brief: 'A guest feels faint on the lift hill and the train is stopped. The lift has no way to step off from.',
      steps: [
        multi('Request resources', 'Select all you need for this incident.', 
          ['Evacuation team', 'Evacuation harnesses', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the lift', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (25-40%).', 'Restraint pressure', 25, 40),
        code('Evacuation order', 'Enter: BRAKE, RELEASE, HARNESS, EVAC.',
          ['BRAKE', 'RELEASE', 'HARNESS', 'EVAC'], ['HARNESS', 'EVAC', 'BRAKE', 'RELEASE']),
        choose('Guest care', 'The guest is safe on the ground. What next?', 
          ['Send the guest back to the queue', 'Call the medical team and stay with the guest', 'Reopen the ride at once', 'Close the park'], 1)
      ]
    },
    {
      id: 'oblivion-major-6', rideId: 'oblivion', severity: 2, title: 'Emergency stop on the lift - evacuation required',
      brief: 'An emergency stop has left a loaded train on the lift. The ride cannot restart.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Evacuation harnesses', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the lift', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Brake pressure', 'Set brake pressure into the green zone (30-45%).', 'Brake pressure', 30, 45),
        code('Evacuation order', 'Enter: BRAKE, RELEASE, EVAC, RESET.',
          ['BRAKE', 'RELEASE', 'EVAC', 'RESET'], ['EVAC', 'RESET', 'BRAKE', 'RELEASE']),
        choose('Guest evacuation', 'How do guests leave the lift?', 
          ['Climb down the structure alone', 'With the evacuation team in harnesses', 'Slide down the drop', 'Stay in the train'], 1)
      ]
    },
    {
      id: 'oblivion-critical-2', rideId: 'oblivion', severity: 3, title: 'Guest injured in the tunnel after a second impact',
      brief: 'The train struck the tunnel wall and a guest is injured. Fire & Rescue and the Ambulance are needed now.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the tunnel rescue. Ambulance for the injured guest.'),
        toggles('Isolate the tunnel', 'Switch OFF Traction Power and Brake Power. Turn Tunnel Lights ON.',
          [sw('Traction Power', true, false), sw('Brake Power', true, false), sw('Tunnel Lights', false, true)], 'Isolate'),
        hold('Brake pressure', 'Set brake pressure into the green zone (20-35%).', 'Brake pressure', 20, 35),
        code('Emergency reset', 'Enter: LIGHTS, BRAKE, RELEASE, RESET.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'RESET'], ['RELEASE', 'LIGHTS', 'RESET', 'BRAKE']),
        choose('Handover', 'What does the fire officer need from you first?', 
          ['Isolation confirmed and guest numbers on the train', 'A cup of tea', 'The timetable', 'The queue length'], 0)
      ]
    },
    {
      id: 'oblivion-critical-3', rideId: 'oblivion', severity: 3, title: 'Smoke in the tunnel',
      brief: 'Smoke is pouring from the tunnel after a train stopped inside. Guests are inside and coughing.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the tunnel rescue. Ambulance for smoke inhalation.'),
        toggles('Isolate the tunnel', 'Switch OFF Traction Power, Brake Power and Fuel Valve. Turn Tunnel Lights ON.',
          [sw('Traction Power', true, false), sw('Brake Power', true, false), sw('Fuel Valve', true, false), sw('Tunnel Lights', false, true)], 'Isolate'),
        hold('Brake pressure', 'Set brake pressure into the green zone (20-35%).', 'Brake pressure', 20, 35),
        code('Emergency order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['EVAC', 'LIGHTS', 'BRAKE', 'RELEASE']),
        choose('Fire service handover', 'What do you tell the fire officer first?', 
          ['Isolation status, guest count and the tunnel layout', 'A cup of tea', 'The queue time', 'Nothing'], 0)
      ]
    },
    {
      id: 'oblivion-critical-4', rideId: 'oblivion', severity: 3, title: 'Train derailed on the brake run',
      brief: 'A train has come off the track on the brake run and guests are trapped. Several are injured.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the rescue. Ambulance for the injured guests. Police for the derailment.'),
        toggles('Isolate all power', 'Switch OFF Traction Power and Brake Power. Turn Tunnel Lights ON.',
          [sw('Traction Power', true, false), sw('Brake Power', true, false), sw('Tunnel Lights', false, true)], 'Isolate'),
        hold('Brake pressure', 'Set brake pressure into the green zone (20-35%).', 'Brake pressure', 20, 35),
        code('Rescue order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['HARNESS', 'RELEASE', 'BRAKE', 'EVAC']),
        choose('Scene control', 'What do you do while the emergency services are on scene?', 
          ['Confirm the isolation and preserve the scene for the investigation', 'Take over first aid', 'Film the scene', 'Go home'], 0)
      ]
    },
    {
      id: 'oblivion-critical-5', rideId: 'oblivion', severity: 3, title: 'Fire on a train in the tunnel',
      brief: 'A fire has started on a train in the tunnel. Guests are on board. Fire & Rescue and the Ambulance are needed now.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the fire. Ambulance for the injured guests.'),
        toggles('Isolate the tunnel', 'Switch OFF Traction Power, Brake Power and Fuel Valve. Turn Tunnel Lights ON.',
          [sw('Traction Power', true, false), sw('Brake Power', true, false), sw('Fuel Valve', true, false), sw('Tunnel Lights', false, true)], 'Isolate'),
        hold('Brake pressure', 'Set brake pressure into the green zone (20-35%).', 'Brake pressure', 20, 35),
        code('Emergency order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['RELEASE', 'LIGHTS', 'EVAC', 'BRAKE']),
        choose('Fire service handover', 'What do you hand the fire officer first?', 
          ['Isolation status, guest count and the tunnel layout', 'A cup of tea', 'The timetable', 'The photo prints'], 0)
      ]
    },
    {
      id: 'oblivion-critical-6', rideId: 'oblivion', severity: 3, title: 'Two riders hurt in a collision on the brake run',
      brief: 'Two trains have collided on the brake run and riders are hurt. Emergency services are needed now.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the rescue. Ambulance for the injured riders. Police for the collision.'),
        toggles('Isolate all power', 'Switch OFF Traction Power and Brake Power. Leave Comms ON.',
          [sw('Traction Power', true, false), sw('Brake Power', true, false), sw('Comms', true, true)], 'Isolate'),
        hold('Release brake pressure', 'Set brake pressure into the green zone (20-35%).', 'Brake pressure', 20, 35),
        code('Emergency order', 'Enter: BRAKE, RELEASE, LOCK, RESET.',
          ['BRAKE', 'RELEASE', 'LOCK', 'RESET'], ['LOCK', 'RESET', 'BRAKE', 'RELEASE']),
        choose('Handover', 'What does the incident commander need from you first?', 
          ['Isolation confirmed and the number of guests on board', 'A coffee', 'The queue time', 'Nothing'], 0)
      ]
    }
  );
})();
