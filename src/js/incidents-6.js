/* Extra incidents: Wicker Man, Galactica, Rita, Thirteen */
'use strict';

(function () {
  const D = OPM.DATA;
  const { choose, multi, sw, toggles, hold, slider, code, bolts, call999 } = OPM.B;

  D.INCIDENTS.push(
    /* ---------------- WICKER MAN ---------------- */
    {
      id: 'wicker-man-minor-2', rideId: 'wicker-man', severity: 0, title: 'Flame effect fault on the effigy',
      brief: 'The flame effect on the giant effigy will not fire. The ride is held.',
      steps: [
        choose('Read the panel', 'Flame effect: NO IGNITION. Gas valve: OK. Brakes: OK. What is the fault?', 
          ['Igniter fault', 'Brake failure', 'Wheel loose', 'Lift fault'], 0),
        toggles('Isolate the flame', 'Switch OFF Igniter Power and Gas Valve. Leave Comms ON.',
          [sw('Igniter Power', true, false), sw('Gas Valve', true, false), sw('Comms', true, true)], 'Isolate'),
        bolts('Fit the new igniter', 'Tighten all four bolts on the igniter.', 4),
        code('Flame reset', 'Enter: IGNITER, GAS, TEST, RESET.',
          ['IGNITER', 'GAS', 'TEST', 'RESET'], ['GAS', 'TEST', 'IGNITER', 'RESET'])
      ]
    },
    {
      id: 'wicker-man-minor-3', rideId: 'wicker-man', severity: 0, title: 'Lift chain tension warning',
      brief: 'The lift chain tension warning has tripped. The ride is held at the station.',
      steps: [
        choose('Read the panel', 'Chain tension: LOW. Motor: OK. Brakes: OK. What is the fault?', 
          ['Chain tension fault', 'Brake fault', 'Wheel fault', 'Restraint fault'], 0),
        toggles('Isolate the lift', 'Switch OFF Lift Motor and Traction Power. Leave Station Controls ON.',
          [sw('Lift Motor', true, false), sw('Station Controls', true, true), sw('Traction Power', true, false)], 'Isolate'),
        slider('Chain tension', 'Set the chain tension into the green zone (10-12 kN).', 'Chain tension', 6, 16, 10, 12, 7.5, ' kN'),
        code('Lift reset', 'Enter: CHAIN, TENSION, TEST, RESET.',
          ['CHAIN', 'TENSION', 'TEST', 'RESET'], ['TEST', 'RESET', 'CHAIN', 'TENSION'])
      ]
    },
    {
      id: 'wicker-man-minor-4', rideId: 'wicker-man', severity: 0, title: 'Brake sensor warning',
      brief: 'Brake sensor B-01 is giving intermittent readings. The ride is held.',
      steps: [
        choose('Read the panel', 'Brake sensor B-01: INTERMITTENT. Brakes: OK. Chain: OK. What is the fault?', 
          ['Sensor B-01 fault', 'Brake pads worn', 'Chain snapped', 'Wheel flat spot'], 0),
        toggles('Isolate the brakes', 'Switch OFF Brake Control and Sensor Bus. Leave Comms ON.',
          [sw('Brake Control', true, false), sw('Comms', true, true), sw('Sensor Bus', true, false)], 'Isolate'),
        bolts('Clean and refit the sensor', 'Tighten all four bolts on the sensor housing.', 4),
        code('Brake reset', 'Enter: SENSOR, BRAKE, TEST, RESET.',
          ['SENSOR', 'BRAKE', 'TEST', 'RESET'], ['BRAKE', 'SENSOR', 'RESET', 'TEST'])
      ]
    },
    {
      id: 'wicker-man-minor-5', rideId: 'wicker-man', severity: 0, title: 'Restraint seat sensor error',
      brief: 'Seat 5 is not reporting a locked status. The train is held in the station.',
      steps: [
        choose('Read the panel', 'Seat 5 lock: NO SIGNAL. Other seats: LOCKED. What is the fault?', 
          ['Seat 5 restraint sensor', 'Brake fault', 'Chain fault', 'Motor fault'], 0),
        toggles('Isolate the station', 'Switch OFF Station Power and Restraint Bus. Leave Comms ON.',
          [sw('Station Power', true, false), sw('Comms', true, true), sw('Restraint Bus', true, false)], 'Isolate'),
        bolts('Refit the sensor', 'Tighten all four bolts on the seat 5 sensor.', 4),
        code('Restraint reset', 'Enter: SEAT 5, SENSOR, LOCK, RESET.',
          ['SEAT 5', 'SENSOR', 'LOCK', 'RESET'], ['LOCK', 'RESET', 'SEAT 5', 'SENSOR'])
      ]
    },
    {
      id: 'wicker-man-minor-6', rideId: 'wicker-man', severity: 0, title: 'Timber structure pressure sensor',
      brief: 'A timber beam sensor has tripped on the first turn. The ride is held until the beam is checked.',
      steps: [
        choose('Read the panel', 'Beam sensor S-2: TRIPPED. Beam: OK on camera. Brakes: OK. What is the fault?', 
          ['Beam sensor S-2 fault', 'Beam is broken', 'Brake fault', 'Lift fault'], 0,
          'The camera shows the beam is intact.'),
        toggles('Isolate the sensors', 'Switch OFF Sensor Power. Leave Station Controls ON and Comms ON.',
          [sw('Sensor Power', true, false), sw('Station Controls', true, true), sw('Comms', true, true)], 'Isolate'),
        slider('Sensor gap', 'Set the beam sensor gap into the green zone (3.0-4.0 mm).', 'Sensor gap', 0, 8, 3.0, 4.0, 6.5, ' mm'),
        code('Sensor reset', 'Enter: BEAM, SENSOR, TEST, RESET.',
          ['BEAM', 'SENSOR', 'TEST', 'RESET'], ['TEST', 'RESET', 'BEAM', 'SENSOR'])
      ]
    },
    {
      id: 'wicker-man-medium-2', rideId: 'wicker-man', severity: 1, title: 'Train stalled on the lift hill',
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
      id: 'wicker-man-medium-3', rideId: 'wicker-man', severity: 1, title: 'Chain lift drive fault',
      brief: 'The chain lift drive has tripped and will not start. The ride is held at the station.',
      steps: [
        choose('First action', 'The chain lift drive has tripped. What first?', 
          ['Force the lift to start', 'Isolate the lift and check the drive', 'Send a test train', 'Release the restraints'], 1),
        toggles('Isolate the lift', 'Switch OFF Lift Motor and Traction Power. Leave Station Controls ON.',
          [sw('Lift Motor', true, false), sw('Station Controls', true, true), sw('Traction Power', true, false)], 'Isolate'),
        slider('Drive current', 'Set the lift drive current into the green zone (18-22 A).', 'Drive current', 10, 30, 18, 22, 26, ' A'),
        code('Lift reset', 'Enter: LIFT, DRIVE, TEST, RESET.',
          ['LIFT', 'DRIVE', 'TEST', 'RESET'], ['DRIVE', 'RESET', 'LIFT', 'TEST']),
        choose('Handback', 'What must pass before the ride reopens?', 
          ['One test cycle', 'Three test cycles with a full train', 'The queue has gone', 'Nothing'], 1)
      ]
    },
    {
      id: 'wicker-man-medium-4', rideId: 'wicker-man', severity: 1, title: 'Brake fin wear warning',
      brief: 'A brake fin has worn past its limit. The ride is held at the station.',
      steps: [
        choose('First action', 'A brake fin is worn past its limit. What first?', 
          ['Ignore it and run the ride', 'Isolate the brakes and replace the fin', 'Run a test train', 'Reset the sensors'], 1),
        toggles('Isolate the brakes', 'Switch OFF Brake Control and Traction Power. Leave Comms ON.',
          [sw('Brake Control', true, false), sw('Traction Power', true, false), sw('Comms', true, true)], 'Isolate'),
        bolts('Fit the new fin', 'Tighten all four bolts on the new brake fin.', 4),
        code('Brake reset', 'Enter: FIN, BRAKE, TEST, RESET.',
          ['FIN', 'BRAKE', 'TEST', 'RESET'], ['BRAKE', 'FIN', 'RESET', 'TEST']),
        choose('Handback', 'The fin is fitted. What next?', 
          ['Reopen immediately', 'Run a brake test and log the result', 'Send a loaded train at once', 'Ignore it'], 1)
      ]
    },
    {
      id: 'wicker-man-medium-5', rideId: 'wicker-man', severity: 1, title: 'Faulty block sensor reads occupied',
      brief: 'A block sensor reads as occupied, but no train is there. The ride is held.',
      steps: [
        choose('Read the panel', 'Camera: NO TRAIN. Block sensor 4: OCCUPIED. Trains: both in the station. What is the fault?', 
          ['Block sensor 4 fault', 'Train missing', 'Brake failure', 'Chain failure'], 0,
          'The camera shows the block is empty.'),
        toggles('Isolate the sensors', 'Switch OFF Block Control and Sensor Bus. Leave Comms ON.',
          [sw('Block Control', true, false), sw('Sensor Bus', true, false), sw('Comms', true, true)], 'Isolate'),
        bolts('Refit the sensor', 'Tighten all four bolts on block sensor 4.', 4),
        code('Sensor reset', 'Enter: SENSOR, BLOCK, TEST, RESET.',
          ['SENSOR', 'BLOCK', 'TEST', 'RESET'], ['RESET', 'BLOCK', 'SENSOR', 'TEST']),
        choose('Handback', 'The sensor reads clear. What next?', 
          ['Reopen immediately', 'Run three test cycles and watch the camera on that block', 'Ignore it', 'Send a loaded train at once'], 1)
      ]
    },
    {
      id: 'wicker-man-medium-6', rideId: 'wicker-man', severity: 1, title: 'Station power dip',
      brief: 'The station lost mains power and switched to backup. Trains are held on the brake run.',
      steps: [
        choose('First action', 'Mains power has dropped. What first?', 
          ['Start the backup generator', 'Tell guests to leave', 'Restart the lift', 'Open the restraints'], 0),
        toggles('Switch to backup', 'Switch OFF Utility Power. Turn Generator ON. Leave Comms ON.',
          [sw('Utility Power', true, false), sw('Generator', false, true), sw('Comms', true, true)], 'Switch to backup'),
        slider('Generator frequency', 'Set the generator frequency into the green zone (49.8-50.2 Hz).', 'Frequency', 48, 52, 49.8, 50.2, 48.5, ' Hz'),
        code('Station reset', 'Enter: POWER, GEN, TEST, RESET.',
          ['POWER', 'GEN', 'TEST', 'RESET'], ['POWER', 'RESET', 'GEN', 'TEST']),
        choose('Handback', 'The station is stable. What next?', 
          ['Reopen immediately', 'Run a full test cycle and check the backup log', 'Switch the generator off', 'Send guests home'], 1)
      ]
    },
    {
      id: 'wicker-man-major-2', rideId: 'wicker-man', severity: 2, title: 'Train valleyed between the first drops',
      brief: 'A train has valleyed between the first two drops. Guests are on board and a recovery is needed.',
      steps: [
        multi('Request resources', 'Select all you need for a safe recovery.', 
          ['Evacuation team', 'Recovery winch', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate for recovery', 'Switch OFF Traction Power and Lift Motor. Turn Winch Control ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Winch Control', false, true)], 'Isolate'),
        hold('Winch tension', 'Build winch tension into the green zone (45-60%).', 'Winch tension', 45, 60),
        code('Recovery order', 'Enter: RELEASE, WINCH, BRAKE, RESET.',
          ['RELEASE', 'WINCH', 'BRAKE', 'RESET'], ['WINCH', 'RESET', 'RELEASE', 'BRAKE']),
        choose('After the evacuation', 'Guests are off and the train is back in the station. What now?', 
          ['Reopen immediately', 'Inspect the wheels and track, then run three test cycles', 'Close the park', 'Blame the sensor'], 1)
      ]
    },
    {
      id: 'wicker-man-major-3', rideId: 'wicker-man', severity: 2, title: 'Train stopped in the tunnel - evacuation',
      brief: 'A train is stopped in the dark tunnel. Guests are on board and the exit is a walk away.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Portable lighting', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Secure the tunnel', 'Switch OFF Traction Power and Lift Motor. Turn Tunnel Lights ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Tunnel Lights', false, true)], 'Secure tunnel'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (30-45%).', 'Restraint pressure', 30, 45),
        code('Evacuation order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['BRAKE', 'EVAC', 'LIGHTS', 'RELEASE']),
        choose('Evacuation route', 'How do guests walk out?', 
          ['Along the lit walkway with the evacuation team', 'Along the track alone', 'Through the service door alone', 'Stay in the train'], 0)
      ]
    },
    {
      id: 'wicker-man-major-4', rideId: 'wicker-man', severity: 2, title: 'Guest with a heart condition unwell on the brake run',
      brief: 'A guest feels unwell on the brake run. The train is stopped and the guests are on board.',
      steps: [
        multi('Request resources', 'Select all you need for this incident.', 
          ['Evacuation team', 'First aid team', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the ride', 'Switch OFF Traction Power and Lift Motor. Turn Evac Lighting ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Evac Lighting', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (30-45%).', 'Restraint pressure', 30, 45),
        code('Evacuation order', 'Enter: FIRST AID, LIGHT, RELEASE, EVAC.',
          ['FIRST AID', 'LIGHT', 'RELEASE', 'EVAC'], ['RELEASE', 'EVAC', 'FIRST AID', 'LIGHT']),
        choose('Guest care', 'The first aider is with the guest. What next?', 
          ['Send the guest back to the queue', 'Stay with the guest until the medical team takes over, then log the incident', 'Reopen the ride at once', 'Close the park'], 1)
      ]
    },
    {
      id: 'wicker-man-major-5', rideId: 'wicker-man', severity: 2, title: 'Emergency stop - brake indicator warning',
      brief: 'An emergency stop has left a loaded train on the brake run. The brakes show a warning.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Evacuation harnesses', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the brakes', 'Switch OFF Brake Control and Traction Power. Turn Anti-Rollback ON.',
          [sw('Brake Control', true, false), sw('Traction Power', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Brake pressure', 'Set brake pressure into the green zone (35-50%).', 'Brake pressure', 35, 50),
        code('Evacuation order', 'Enter: BRAKE, LIGHT, RELEASE, EVAC.',
          ['BRAKE', 'LIGHT', 'RELEASE', 'EVAC'], ['LIGHT', 'EVAC', 'BRAKE', 'RELEASE']),
        choose('Evacuation route', 'How do guests leave the train?', 
          ['Walk along the track alone', 'With the evacuation team along the marked walkway', 'Jump down from the train', 'Stay seated'], 1)
      ]
    },
    {
      id: 'wicker-man-major-6', rideId: 'wicker-man', severity: 2, title: 'Scaffolding left on the track',
      brief: 'Repair scaffolding has been left on the track on the second drop. The ride is stopped before that point.',
      steps: [
        multi('Request resources', 'Select all you need to clear the track.', 
          ['Engineering team', 'Removal and lifting kit', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the circuit', 'Switch OFF Traction Power and Lift Motor. Turn Work Lights ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Work Lights', false, true)], 'Isolate'),
        hold('Track clearance', 'Hold to measure the track clearance. Release in the green zone (70-85%).', 'Track clearance', 70, 85),
        code('Return to service', 'Enter: CLEAR, TRACK, TEST, RESET.',
          ['CLEAR', 'TRACK', 'TEST', 'RESET'], ['TEST', 'TRACK', 'RESET', 'CLEAR']),
        choose('Handback', 'The track is clear. What next?', 
          ['Reopen immediately', 'Walk the whole circuit, then run three test cycles', 'Send a loaded train at once', 'Close the park'], 1)
      ]
    },
    {
      id: 'wicker-man-critical-2', rideId: 'wicker-man', severity: 3, title: 'Fire in the station roof',
      brief: 'Fire has broken out in the station roof over the train. Guests are in the station and on the train.',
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
      id: 'wicker-man-critical-3', rideId: 'wicker-man', severity: 3, title: 'Guest burned by a flame effect',
      brief: 'A guest has come into contact with a flame effect and is seriously burned. Fire & Rescue and the Ambulance are needed now.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the fire watch. Ambulance for the burned guest.'),
        toggles('Isolate the flame', 'Switch OFF Gas Valve, Igniter Power and Traction Power.',
          [sw('Gas Valve', true, false), sw('Igniter Power', true, false), sw('Traction Power', true, false)], 'Isolate'),
        hold('Release restraint pressure', 'Set hydraulic pressure into the green zone (30-45%).', 'Hydraulic pressure', 30, 45),
        code('Emergency order', 'Enter: GAS, BRAKE, RELEASE, RESET.',
          ['GAS', 'BRAKE', 'RELEASE', 'RESET'], ['RELEASE', 'GAS', 'RESET', 'BRAKE']),
        choose('Handover', 'What do you hand the incident commander first?', 
          ['Isolation status, guest count and the flame effect layout', 'A coffee', 'The queue time', 'Nothing'], 0)
      ]
    },
    {
      id: 'wicker-man-critical-4', rideId: 'wicker-man', severity: 3, title: 'Train derailed on the first drop',
      brief: 'A train has come off the track on the first drop and guests are trapped with injuries. Emergency services are needed now.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the rescue. Ambulance for the injured guests. Police for the derailment.'),
        toggles('Isolate all power', 'Switch OFF Traction Power, Lift Motor and Brake Power.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Brake Power', true, false)], 'Isolate'),
        hold('Release restraint pressure', 'Set hydraulic pressure into the green zone (30-45%).', 'Hydraulic pressure', 30, 45),
        code('Rescue order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['HARNESS', 'EVAC', 'RELEASE', 'BRAKE']),
        choose('Scene control', 'What do you do while the emergency services are on scene?', 
          ['Confirm the isolation and preserve the scene for the investigation', 'Take over first aid', 'Film the scene', 'Go home'], 0)
      ]
    },
    {
      id: 'wicker-man-critical-5', rideId: 'wicker-man', severity: 3, title: 'Wicker structure collapse closes the track',
      brief: 'Part of the wicker structure has collapsed onto the track. A guest on a passing train is hurt.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the rescue. Ambulance for the injured guest. Police for the structural failure.'),
        toggles('Isolate the ride', 'Switch OFF Traction Power, Lift Motor and Brake Power.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Brake Power', true, false)], 'Isolate'),
        hold('Release restraint pressure', 'Set hydraulic pressure into the green zone (30-45%).', 'Hydraulic pressure', 30, 45),
        code('Rescue order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['RELEASE', 'HARNESS', 'EVAC', 'BRAKE']),
        choose('After the rescue', 'Guests are safe. What happens to the ride now?', 
          ['Reopen tomorrow', 'It stays closed until a structural engineer signs it off', 'Reopen for one train', 'Open only the front row'], 1)
      ]
    },
    {
      id: 'wicker-man-critical-6', rideId: 'wicker-man', severity: 3, title: 'Brake failure on the final run - train collides with the station barrier',
      brief: 'The brakes failed and the train hit the station barrier. Several guests are injured. Emergency services are needed now.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the rescue. Ambulance for the injured guests. Police for the collision.'),
        toggles('Isolate all power', 'Switch OFF Traction Power, Lift Motor and Brake Power.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Brake Power', true, false)], 'Isolate'),
        hold('Release restraint pressure', 'Set hydraulic pressure into the green zone (30-45%).', 'Hydraulic pressure', 30, 45),
        code('Emergency order', 'Enter: BRAKE, RELEASE, LOCK, RESET.',
          ['BRAKE', 'RELEASE', 'LOCK', 'RESET'], ['LOCK', 'RESET', 'RELEASE', 'BRAKE']),
        choose('Handover', 'What does the incident commander need from you first?', 
          ['Isolation confirmed and the number of guests on board', 'A coffee', 'The queue time', 'Nothing'], 0)
      ]
    },

    /* ---------------- GALACTICA ---------------- */
    {
      id: 'galactica-minor-2', rideId: 'galactica', severity: 0, title: 'Flying position sensor fault',
      brief: 'The flying position sensor on seat 1 is not reading. The train is held in the station.',
      steps: [
        choose('Read the panel', 'Seat 1 position: NO SIGNAL. Other seats: OK. Brakes: OK. What is the fault?', 
          ['Position sensor fault', 'Brake fault', 'Chain fault', 'Lift fault'], 0),
        toggles('Isolate the station', 'Switch OFF Station Power and Sensor Bus. Leave Comms ON.',
          [sw('Station Power', true, false), sw('Sensor Bus', true, false), sw('Comms', true, true)], 'Isolate'),
        bolts('Refit the sensor', 'Tighten all four bolts on the seat 1 position sensor.', 4),
        code('Position reset', 'Enter: SENSOR, POSITION, TEST, RESET.',
          ['SENSOR', 'POSITION', 'TEST', 'RESET'], ['POSITION', 'SENSOR', 'RESET', 'TEST'])
      ]
    },
    {
      id: 'galactica-minor-3', rideId: 'galactica', severity: 0, title: 'Air jet effect fault',
      brief: 'The air jet effect in the tunnel is not firing. The ride is held while the effect is checked.',
      steps: [
        choose('Read the panel', 'Air jets: NO OUTPUT. Air supply: OK. Ride controls: OK. What is the fault?', 
          ['Air jet valve fault', 'Brake failure', 'Wheel flat spot', 'Lift fault'], 0),
        toggles('Isolate the effects', 'Switch OFF Air Jet Valve and Effect Control. Leave Comms ON.',
          [sw('Air Jet Valve', true, false), sw('Effect Control', true, false), sw('Comms', true, true)], 'Isolate'),
        slider('Air pressure', 'Set the air jet pressure into the green zone (4.0-5.0 bar).', 'Air pressure', 0, 10, 4.0, 5.0, 2.9, ' bar'),
        code('Effect reset', 'Enter: JET, AIR, EFFECT, RESET.',
          ['JET', 'AIR', 'EFFECT', 'RESET'], ['EFFECT', 'RESET', 'JET', 'AIR'])
      ]
    },
    {
      id: 'galactica-minor-4', rideId: 'galactica', severity: 0, title: 'Launch chain tension warning',
      brief: 'The launch chain tension warning has tripped. The ride is held at the station.',
      steps: [
        choose('Read the panel', 'Chain tension: LOW. Motor: OK. Brakes: OK. What is the fault?', 
          ['Chain tension fault', 'Brake fault', 'Wheel fault', 'Restraint fault'], 0),
        toggles('Isolate the lift', 'Switch OFF Lift Motor and Traction Power. Leave Station Controls ON.',
          [sw('Lift Motor', true, false), sw('Station Controls', true, true), sw('Traction Power', true, false)], 'Isolate'),
        slider('Chain tension', 'Set chain tension into the green zone (10-12 kN).', 'Chain tension', 6, 16, 10, 12, 7.8, ' kN'),
        code('Lift reset', 'Enter: CHAIN, TENSION, TEST, RESET.',
          ['CHAIN', 'TENSION', 'TEST', 'RESET'], ['TEST', 'CHAIN', 'RESET', 'TENSION'])
      ]
    },
    {
      id: 'galactica-minor-5', rideId: 'galactica', severity: 0, title: 'Flight display fault on the station portal',
      brief: 'The flight display portal is frozen. The ride is held while the show is checked.',
      steps: [
        choose('Read the panel', 'Portal display: FROZEN. Show control: OK. What is the fault?', 
          ['Portal display controller fault', 'Brake failure', 'Chain fault', 'Restraint fault'], 0),
        toggles('Isolate the display', 'Switch OFF Display Controller and Effect Control. Leave Comms ON.',
          [sw('Display Controller', true, false), sw('Effect Control', true, false), sw('Comms', true, true)], 'Isolate'),
        bolts('Fit the new controller', 'Tighten all four bolts on the display controller.', 4),
        code('Display reset', 'Enter: DISPLAY, PORTAL, TEST, RESET.',
          ['DISPLAY', 'PORTAL', 'TEST', 'RESET'], ['PORTAL', 'TEST', 'DISPLAY', 'RESET'])
      ]
    },
    {
      id: 'galactica-minor-6', rideId: 'galactica', severity: 0, title: 'Lift motor temperature warning',
      brief: 'The lift motor is running hot. The ride is held at the station.',
      steps: [
        choose('Read the panel', 'Lift motor: 103 C. Cooling fan: OFFLINE. Chain: OK. What is the fault?', 
          ['Cooling fan fault', 'Chain fault', 'Brake fault', 'Wheel flat spot'], 0),
        toggles('Isolate the lift', 'Switch OFF Lift Motor and Traction Power. Leave Station Controls ON.',
          [sw('Lift Motor', true, false), sw('Station Controls', true, true), sw('Traction Power', true, false)], 'Isolate'),
        hold('Cool the motor', 'Hold the cooling fan until the motor temperature is in the green zone (30-40%).', 'Motor temperature', 30, 40),
        code('Lift reset', 'Enter: FAN, TEMP, LIFT, RESET.',
          ['FAN', 'TEMP', 'LIFT', 'RESET'], ['LIFT', 'FAN', 'RESET', 'TEMP'])
      ]
    },
    {
      id: 'galactica-medium-2', rideId: 'galactica', severity: 1, title: 'Train stalled on the lift hill',
      brief: 'A train has stopped on the lift hill. Guests are on board in flying position.',
      steps: [
        choose('First action', 'A loaded train is stalled on the lift. What first?', 
          ['Tell guests to climb down', 'Isolate the lift and secure the train', 'Restart the lift at once', 'Release the restraints'], 1),
        toggles('Isolate the lift', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Lift pressure', 'Bleed the lift line into the green zone (40-55%).', 'Line pressure', 40, 55),
        code('Lift reset', 'Enter: BRAKE, SENSOR, LIFT, START.',
          ['BRAKE', 'SENSOR', 'LIFT', 'START'], ['SENSOR', 'START', 'BRAKE', 'LIFT']),
        choose('Handback', 'What confirms the ride is safe to reopen?', 
          ['Guests look calm', 'Brakes hold, sensors read clear and a test cycle passes', 'The train is empty', 'The lift is warm'], 1)
      ]
    },
    {
      id: 'galactica-medium-3', rideId: 'galactica', severity: 1, title: 'Restraint bus fault',
      brief: 'The restraint bus has lost communication with two rows. The train is held in the station.',
      steps: [
        choose('First action', 'The restraint bus has lost communication. What first?', 
          ['Force the barriers open', 'Isolate the restraint bus and hold the station', 'Start the lift', 'Ignore the warning'], 1),
        toggles('Isolate the bus', 'Switch OFF Restraint Bus and Station Power. Leave Comms ON.',
          [sw('Restraint Bus', true, false), sw('Station Power', true, false), sw('Comms', true, true)], 'Isolate'),
        hold('Bus test', 'Hold to test the restraint bus. Release in the green zone (55-70%).', 'Bus signal', 55, 70),
        code('Bus reset', 'Enter: BUS, RESTRAINT, TEST, RESET.',
          ['BUS', 'RESTRAINT', 'TEST', 'RESET'], ['TEST', 'RESET', 'BUS', 'RESTRAINT']),
        choose('Handback', 'The bus is good on test. What next?', 
          ['Reopen immediately', 'Test the restraints on every seat and log the result', 'Send a loaded train at once', 'Close the ride for the day'], 1)
      ]
    },
    {
      id: 'galactica-medium-4', rideId: 'galactica', severity: 1, title: 'Brake run fault',
      brief: 'A brake caliper on the final run is loose and the brake test has failed. A train is held at the station.',
      steps: [
        choose('First action', 'The brake test has failed. What first?', 
          ['Send a loaded train', 'Isolate the brakes and hold the station', 'Increase the lift speed', 'Ignore the warning'], 1),
        toggles('Isolate the brakes', 'Switch OFF Brake Power and Drive. Turn Holding Brake ON.',
          [sw('Brake Power', true, false), sw('Drive', true, false), sw('Holding Brake', false, true)], 'Isolate'),
        bolts('Tighten the caliper bolts', 'Tighten all four brake caliper bolts.', 4),
        hold('Brake pressure test', 'Hold the test and release in the green zone (45-60%).', 'Brake pressure', 45, 60),
        code('Brake reset', 'Enter: BRAKE, HOLD, TEST, RESET.',
          ['BRAKE', 'HOLD', 'TEST', 'RESET'], ['HOLD', 'TEST', 'BRAKE', 'RESET'])
      ]
    },
    {
      id: 'galactica-medium-5', rideId: 'galactica', severity: 1, title: 'Faulty sensor reads a phantom train',
      brief: 'A block sensor reads as occupied, but no train is there. The ride is held.',
      steps: [
        choose('Read the panel', 'Camera: NO TRAIN. Block sensor 8: OCCUPIED. Trains: in the station. What is the fault?', 
          ['Block sensor 8 fault', 'Train missing', 'Brake failure', 'Chain failure'], 0,
          'The camera shows the block is empty.'),
        toggles('Isolate the sensors', 'Switch OFF Block Control and Sensor Bus. Leave Comms ON.',
          [sw('Block Control', true, false), sw('Sensor Bus', true, false), sw('Comms', true, true)], 'Isolate'),
        bolts('Refit the sensor', 'Tighten all four bolts on block sensor 8.', 4),
        code('Sensor reset', 'Enter: SENSOR, BLOCK, TEST, RESET.',
          ['SENSOR', 'BLOCK', 'TEST', 'RESET'], ['BLOCK', 'RESET', 'SENSOR', 'TEST']),
        choose('Handback', 'The sensor reads clear. What next?', 
          ['Reopen immediately', 'Run three test cycles and watch the camera on that block', 'Ignore it', 'Send a loaded train at once'], 1)
      ]
    },
    {
      id: 'galactica-medium-6', rideId: 'galactica', severity: 1, title: 'Transfer track fault',
      brief: 'The transfer track will not lock into position. The ride is held while the track is checked.',
      steps: [
        choose('First action', 'The transfer track will not lock into position. What first?', 
          ['Send a test train', 'Isolate the transfer track and check the lock', 'Force the track into place', 'Ignore the warning'], 1),
        toggles('Isolate the transfer track', 'Switch OFF Transfer Drive and Traction Power. Leave Comms ON.',
          [sw('Transfer Drive', true, false), sw('Traction Power', true, false), sw('Comms', true, true)], 'Isolate'),
        slider('Track position', 'Set the transfer track position into the green zone (95-100 mm).', 'Position', 80, 110, 95, 100, 87, ' mm'),
        code('Track reset', 'Enter: TRACK, LOCK, TEST, RESET.',
          ['TRACK', 'LOCK', 'TEST', 'RESET'], ['LOCK', 'TRACK', 'TEST', 'RESET']),
        choose('Handback', 'The track locks on test. What next?', 
          ['Reopen immediately', 'Run a full test cycle and log the result', 'Send a loaded train at once', 'Close the ride for the day'], 1)
      ]
    },
    {
      id: 'galactica-major-2', rideId: 'galactica', severity: 2, title: 'Train stopped in the tunnel - evacuation',
      brief: 'A train is stopped in the tunnel. Guests are on board and face down.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Tunnel lighting', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Secure the tunnel', 'Switch OFF Traction Power and Lift Motor. Turn Tunnel Lights ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Tunnel Lights', false, true)], 'Secure tunnel'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (30-45%).', 'Restraint pressure', 30, 45),
        code('Evacuation order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['BRAKE', 'EVAC', 'LIGHTS', 'RELEASE']),
        choose('Evacuation route', 'How do guests leave the tunnel?', 
          ['Walk along the track alone', 'Walk out with the evacuation team along the lit walkway', 'Crawl under the train', 'Wait in the train'], 1)
      ]
    },
    {
      id: 'galactica-major-3', rideId: 'galactica', severity: 2, title: 'Two trains stopped on the circuit',
      brief: 'An emergency stop has left two trains on the circuit. Guests are on board both trains.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Portable lighting', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the circuit', 'Switch OFF Traction Power and Lift Motor. Turn Evac Lighting ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Evac Lighting', false, true)], 'Isolate'),
        hold('Brake pressure', 'Set brake pressure into the green zone (30-45%).', 'Brake pressure', 30, 45),
        code('Evacuation order', 'Enter: BRAKE, LIGHT, RELEASE, EVAC.',
          ['BRAKE', 'LIGHT', 'RELEASE', 'EVAC'], ['LIGHT', 'EVAC', 'BRAKE', 'RELEASE']),
        choose('Evacuation order', 'Which train do you evacuate first?', 
          ['The train nearest the station exit, then the second train', 'Both trains at the same time', 'Only one train, then reopen', 'Whichever the guests ask for'], 0,
          'Evacuate one train at a time. Start with the train that has the safest route out.')
      ]
    },
    {
      id: 'galactica-major-4', rideId: 'galactica', severity: 2, title: 'Guest taken ill on the brake run',
      brief: 'A guest is feeling faint on the brake run. The train is stopped and guests are on board.',
      steps: [
        multi('Request resources', 'Select all you need for this incident.', 
          ['Evacuation team', 'First aid team', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the ride', 'Switch OFF Traction Power and Lift Motor. Turn Evac Lighting ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Evac Lighting', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (30-45%).', 'Restraint pressure', 30, 45),
        code('Evacuation order', 'Enter: FIRST AID, LIGHT, RELEASE, EVAC.',
          ['FIRST AID', 'LIGHT', 'RELEASE', 'EVAC'], ['RELEASE', 'FIRST AID', 'EVAC', 'LIGHT']),
        choose('Guest care', 'The first aider is with the guest. What next?', 
          ['Send the guest back to the queue', 'Stay with the guest until the medical team takes over, then log the incident', 'Reopen the ride at once', 'Close the park'], 1)
      ]
    },
    {
      id: 'galactica-major-5', rideId: 'galactica', severity: 2, title: 'Train valleyed on the final turn',
      brief: 'A train has valleyed on the final turn. Guests are on board and face down. A recovery is needed.',
      steps: [
        multi('Request resources', 'Select all you need for a safe recovery.', 
          ['Evacuation team', 'Recovery winch', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate for recovery', 'Switch OFF Traction Power and Lift Motor. Turn Winch Control ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Winch Control', false, true)], 'Isolate'),
        hold('Winch tension', 'Build winch tension into the green zone (45-60%).', 'Winch tension', 45, 60),
        code('Recovery order', 'Enter: RELEASE, WINCH, BRAKE, RESET.',
          ['RELEASE', 'WINCH', 'BRAKE', 'RESET'], ['WINCH', 'RELEASE', 'RESET', 'BRAKE']),
        choose('After the evacuation', 'Guests are off and the train is back. What now?', 
          ['Reopen immediately', 'Inspect the wheels and track, then run three test cycles', 'Close the park', 'Blame the sensor'], 1)
      ]
    },
    {
      id: 'galactica-major-6', rideId: 'galactica', severity: 2, title: 'Station roof panel loose after high winds',
      brief: 'A station roof panel has come loose in high winds and hangs over the track. The ride is stopped.',
      steps: [
        multi('Request resources', 'Select all you need to make the station safe.', 
          ['Engineering team', 'Height team and lifting kit', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the station', 'Switch OFF Station Power and Traction Power. Leave Comms ON.',
          [sw('Station Power', true, false), sw('Traction Power', true, false), sw('Comms', true, true)], 'Isolate'),
        hold('Panel alignment', 'Hold to fit the panel. Release in the green zone (80-90%).', 'Panel fit', 80, 90),
        code('Check order', 'Enter: PANEL, ROOF, TEST, RESET.',
          ['PANEL', 'ROOF', 'TEST', 'RESET'], ['ROOF', 'RESET', 'PANEL', 'TEST']),
        choose('Handback', 'The panel is fixed. What next?', 
          ['Reopen immediately', 'Check the roof fixings, then run three test cycles', 'Send guests in at once', 'Close the ride for the day'], 1)
      ]
    },
    {
      id: 'galactica-critical-2', rideId: 'galactica', severity: 3, title: 'Train collision in the station',
      brief: 'Two trains have collided in the station and riders are injured. Emergency services are needed now.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the rescue. Ambulance for the injured riders. Police for the collision.'),
        toggles('Isolate all power', 'Switch OFF Traction Power and Station Power. Leave Comms ON.',
          [sw('Traction Power', true, false), sw('Station Power', true, false), sw('Comms', true, true)], 'Isolate'),
        hold('Release restraint pressure', 'Set hydraulic pressure into the green zone (20-35%).', 'Hydraulic pressure', 20, 35),
        code('Emergency order', 'Enter: BRAKE, RELEASE, LOCK, RESET.',
          ['BRAKE', 'RELEASE', 'LOCK', 'RESET'], ['LOCK', 'RESET', 'BRAKE', 'RELEASE']),
        choose('Scene control', 'What do you do while the emergency services are on scene?', 
          ['Confirm the isolation and preserve the scene', 'Take over first aid', 'Film the scene', 'Leave the park'], 0)
      ]
    },
    {
      id: 'galactica-critical-3', rideId: 'galactica', severity: 3, title: 'Fire in the lift motor house',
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
      id: 'galactica-critical-4', rideId: 'galactica', severity: 3, title: 'Height rescue - guest trapped face down',
      brief: 'A guest is trapped in the flying position after a restraint failure. The guest is injured and calls for help.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the height rescue. Ambulance for the injured guest.'),
        toggles('Isolate the ride', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Set hydraulic pressure into the green zone (25-40%).', 'Hydraulic pressure', 25, 40),
        code('Rescue order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['HARNESS', 'RELEASE', 'EVAC', 'BRAKE']),
        choose('Handover', 'What do you hand the incident commander first?', 
          ['Isolation status, guest count and the train position', 'A coffee', 'The queue time', 'Nothing'], 0)
      ]
    },
    {
      id: 'galactica-critical-5', rideId: 'galactica', severity: 3, title: 'Guest struck in the tunnel during a test run',
      brief: 'A crew member has been struck in the tunnel during a test run. Fire & Rescue and the Ambulance are needed now.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the tunnel. Ambulance for the injured crew member. Police for the incident.'),
        toggles('Isolate the tunnel', 'Switch OFF Traction Power, Lift Motor and Tunnel Lights.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Tunnel Lights', true, false)], 'Isolate'),
        hold('Release restraint pressure', 'Set hydraulic pressure into the green zone (20-35%).', 'Hydraulic pressure', 20, 35),
        code('Rescue order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['RELEASE', 'BRAKE', 'HARNESS', 'EVAC']),
        choose('After the rescue', 'What happens to the tunnel now?', 
          ['Reopen tomorrow', 'It stays closed until a full investigation', 'Reopen for one train', 'Open only the front row'], 1)
      ]
    },
    {
      id: 'galactica-critical-6', rideId: 'galactica', severity: 3, title: 'Fire on the lift hill',
      brief: 'Fire has taken hold on the lift structure. Guests are being evacuated from the lift. Fire and ambulance are needed now.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the fire and the rescue. Ambulance for smoke inhalation.'),
        toggles('Isolate all power', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Set hydraulic pressure into the green zone (25-40%).', 'Hydraulic pressure', 25, 40),
        code('Emergency order', 'Enter: BRAKE, RELEASE, EVAC, RESET.',
          ['BRAKE', 'RELEASE', 'EVAC', 'RESET'], ['RESET', 'EVAC', 'BRAKE', 'RELEASE']),
        choose('Fire service handover', 'What do you hand to the fire officer first?', 
          ['Isolation status, guest count and the structure layout', 'A coffee', 'The day\'s takings', 'Nothing'], 0)
      ]
    }
  );
})();
