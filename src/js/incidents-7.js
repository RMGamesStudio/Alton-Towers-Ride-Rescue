/* Extra incidents: Rita, Thirteen */
'use strict';

(function () {
  const D = OPM.DATA;
  const { choose, multi, sw, toggles, hold, slider, code, bolts, call999 } = OPM.B;

  D.INCIDENTS.push(
    /* ---------------- RITA ---------------- */
    {
      id: 'rita-minor-2', rideId: 'rita', severity: 0, title: 'Launch tire pressure low',
      brief: 'A launch tire is reading low pressure. The launch is held at the station.',
      steps: [
        choose('Read the panel', 'Tire 3 pressure: LOW. Motor: OK. Accumulator: OK. What is the fault?', 
          ['Launch tire pressure fault', 'Brake failure', 'Wheel flat spot', 'Sensor fault'], 0),
        toggles('Isolate the launch', 'Switch OFF Launch Drive and Launch Power. Leave Comms ON.',
          [sw('Launch Drive', true, false), sw('Comms', true, true), sw('Launch Power', true, false)], 'Isolate'),
        slider('Tire pressure', 'Set the tire pressure into the green zone (8.0-8.5 bar).', 'Tire pressure', 6, 12, 8.0, 8.5, 6.8, ' bar'),
        code('Tire reset', 'Enter: TIRE, PRESSURE, TEST, RESET.',
          ['TIRE', 'PRESSURE', 'TEST', 'RESET'], ['TEST', 'TIRE', 'RESET', 'PRESSURE'])
      ]
    },
    {
      id: 'rita-minor-3', rideId: 'rita', severity: 0, title: 'Wheel bearing temperature warning',
      brief: 'The wheel bearing on the final turn is running hot. The ride is held.',
      steps: [
        choose('Read the panel', 'Wheel bearing: 87 C. Lubrication: OK. Brakes: OK. What is the fault?', 
          ['Wheel bearing fault', 'Brake fault', 'Tire fault', 'Sensor fault'], 0),
        toggles('Isolate the ride', 'Switch OFF Traction Power and Drive. Leave Station Controls ON.',
          [sw('Traction Power', true, false), sw('Station Controls', true, true), sw('Drive', true, false)], 'Isolate'),
        bolts('Refit the bearing cover', 'Tighten all four bolts on the wheel bearing cover.', 4),
        code('Bearing reset', 'Enter: BEARING, WHEEL, TEST, RESET.',
          ['BEARING', 'WHEEL', 'TEST', 'RESET'], ['WHEEL', 'RESET', 'BEARING', 'TEST'])
      ]
    },
    {
      id: 'rita-minor-4', rideId: 'rita', severity: 0, title: 'Dispatch sensor fault',
      brief: 'The launch dispatch sensor is not reading a train in position. The ride is held.',
      steps: [
        choose('Read the panel', 'Train in position: YES. Dispatch sensor: NO SIGNAL. What is the fault?', 
          ['Dispatch sensor fault', 'Train missing', 'Brake failure', 'Tire fault'], 0),
        toggles('Isolate the station', 'Switch OFF Station Power and Sensor Bus. Leave Comms ON.',
          [sw('Station Power', true, false), sw('Sensor Bus', true, false), sw('Comms', true, true)], 'Isolate'),
        bolts('Refit the sensor', 'Tighten all four bolts on the dispatch sensor.', 4),
        code('Sensor reset', 'Enter: SENSOR, DISPATCH, TEST, RESET.',
          ['SENSOR', 'DISPATCH', 'TEST', 'RESET'], ['DISPATCH', 'SENSOR', 'RESET', 'TEST'])
      ]
    },
    {
      id: 'rita-minor-5', rideId: 'rita', severity: 0, title: 'Launch lights fault',
      brief: 'The launch lights will not fire. The ride is held while the show is checked.',
      steps: [
        choose('Read the panel', 'Launch lights: NO OUTPUT. Light bus: OK. What is the fault?', 
          ['Launch light controller fault', 'Brake failure', 'Tire fault', 'Restraint fault'], 0),
        toggles('Isolate the lights', 'Switch OFF Light Circuit and Effect Control. Leave Comms ON.',
          [sw('Light Circuit', true, false), sw('Effect Control', true, false), sw('Comms', true, true)], 'Isolate'),
        bolts('Fit the new controller', 'Tighten all four bolts on the launch light controller.', 4),
        code('Light reset', 'Enter: LIGHT, LAUNCH, TEST, RESET.',
          ['LIGHT', 'LAUNCH', 'TEST', 'RESET'], ['TEST', 'RESET', 'LIGHT', 'LAUNCH'])
      ]
    },
    {
      id: 'rita-minor-6', rideId: 'rita', severity: 0, title: 'Restraint seat sensor error',
      brief: 'Seat 4 is not reporting a locked status. The train is held in the station.',
      steps: [
        choose('Read the panel', 'Seat 4 lock: NO SIGNAL. Other seats: LOCKED. What is the fault?', 
          ['Seat 4 restraint sensor', 'Brake fault', 'Tire fault', 'Sensor fault'], 0),
        toggles('Isolate the station', 'Switch OFF Station Power and Restraint Bus. Leave Comms ON.',
          [sw('Station Power', true, false), sw('Comms', true, true), sw('Restraint Bus', true, false)], 'Isolate'),
        bolts('Refit the sensor', 'Tighten all four bolts on the seat 4 sensor.', 4),
        code('Restraint reset', 'Enter: SEAT 4, SENSOR, LOCK, RESET.',
          ['SEAT 4', 'SENSOR', 'LOCK', 'RESET'], ['LOCK', 'RESET', 'SEAT 4', 'SENSOR'])
      ]
    },
    {
      id: 'rita-medium-2', rideId: 'rita', severity: 1, title: 'Boost pressure low',
      brief: 'The boost pressure is low and the launch will not start. A train is held at the station.',
      steps: [
        choose('First action', 'Boost pressure is low. What first?', 
          ['Force the launch', 'Isolate the boost system and charge the accumulator', 'Send a test train', 'Reset the restraints'], 1),
        toggles('Isolate the boost', 'Switch OFF Boost Pump and Launch Drive. Leave Comms ON.',
          [sw('Boost Pump', true, false), sw('Launch Drive', true, false), sw('Comms', true, true)], 'Isolate'),
        hold('Charge the accumulator', 'Hold to charge the accumulator. Release in the green zone (60-70%).', 'Accumulator', 60, 70),
        code('Boost reset', 'Enter: BOOST, ACCUMULATOR, TEST, RESET.',
          ['BOOST', 'ACCUMULATOR', 'TEST', 'RESET'], ['ACCUMULATOR', 'BOOST', 'RESET', 'TEST']),
        choose('Handback', 'Pressure is correct. What next?', 
          ['Reopen immediately', 'Run three test launches and check the speed log', 'Send a loaded train at once', 'Ignore it'], 1)
      ]
    },
    {
      id: 'rita-medium-3', rideId: 'rita', severity: 1, title: 'Brake run fault',
      brief: 'A brake caliper on the final run is loose and the brake test has failed. A train is held at the station.',
      steps: [
        choose('First action', 'The brake test has failed. What first?', 
          ['Send a loaded train', 'Isolate the brakes and hold the station', 'Increase the launch speed', 'Ignore the warning'], 1),
        toggles('Isolate the brakes', 'Switch OFF Brake Power and Drive. Turn Holding Brake ON.',
          [sw('Brake Power', true, false), sw('Drive', true, false), sw('Holding Brake', false, true)], 'Isolate'),
        bolts('Tighten the caliper bolts', 'Tighten all four brake caliper bolts.', 4),
        hold('Brake pressure test', 'Hold the test and release in the green zone (45-60%).', 'Brake pressure', 45, 60),
        code('Brake reset', 'Enter: BRAKE, HOLD, TEST, RESET.',
          ['BRAKE', 'HOLD', 'TEST', 'RESET'], ['TEST', 'BRAKE', 'RESET', 'HOLD'])
      ]
    },
    {
      id: 'rita-medium-4', rideId: 'rita', severity: 1, title: 'Launch gate will not close',
      brief: 'The launch gate will not close on test. The ride is held at the station.',
      steps: [
        choose('First action', 'The launch gate will not close. What first?', 
          ['Send a loaded train', 'Isolate the gate drive and hold the station', 'Force the gate shut', 'Ignore the warning'], 1),
        toggles('Isolate the gate', 'Switch OFF Gate Drive and Launch Power. Leave Comms ON.',
          [sw('Gate Drive', true, false), sw('Launch Power', true, false), sw('Comms', true, true)], 'Isolate'),
        slider('Gate position', 'Set the launch gate position into the green zone (95-100 mm).', 'Position', 80, 110, 95, 100, 86, ' mm'),
        code('Gate reset', 'Enter: GATE, LAUNCH, TEST, RESET.',
          ['GATE', 'LAUNCH', 'TEST', 'RESET'], ['LAUNCH', 'RESET', 'GATE', 'TEST']),
        choose('Handback', 'The gate closes on test. What next?', 
          ['Reopen immediately', 'Run three test launches and log the result', 'Send a loaded train at once', 'Close the ride for the day'], 1)
      ]
    },
    {
      id: 'rita-medium-5', rideId: 'rita', severity: 1, title: 'Launch tire motor fault',
      brief: 'One launch tire motor has tripped. The launch is held.',
      steps: [
        choose('First action', 'A launch tire motor has tripped. What first?', 
          ['Force the motor to run', 'Isolate the launch drive and check the motor', 'Send a test train', 'Reset the restraints'], 1),
        toggles('Isolate the launch', 'Switch OFF Launch Drive and Launch Power. Leave Comms ON.',
          [sw('Launch Drive', true, false), sw('Launch Power', true, false), sw('Comms', true, true)], 'Isolate'),
        slider('Motor current', 'Set the launch tire motor current into the green zone (18-22 A).', 'Motor current', 10, 30, 18, 22, 27, ' A'),
        code('Motor reset', 'Enter: MOTOR, TIRE, TEST, RESET.',
          ['MOTOR', 'TIRE', 'TEST', 'RESET'], ['TIRE', 'MOTOR', 'TEST', 'RESET']),
        choose('Handback', 'The motor runs on test. What next?', 
          ['Reopen immediately', 'Run three test launches and log the result', 'Send a loaded train at once', 'Ignore it'], 1)
      ]
    },
    {
      id: 'rita-medium-6', rideId: 'rita', severity: 1, title: 'Power dip - station on backup',
      brief: 'The station lost mains power and switched to backup. Trains are held on the brake run.',
      steps: [
        choose('First action', 'Mains power has dropped. What first?', 
          ['Start the backup generator', 'Tell guests to leave', 'Restart the launch', 'Open the restraints'], 0),
        toggles('Switch to backup', 'Switch OFF Utility Power. Turn Generator ON. Leave Comms ON.',
          [sw('Utility Power', true, false), sw('Generator', false, true), sw('Comms', true, true)], 'Switch to backup'),
        slider('Generator frequency', 'Set the generator frequency into the green zone (49.8-50.2 Hz).', 'Frequency', 48, 52, 49.8, 50.2, 48.7, ' Hz'),
        code('Station reset', 'Enter: POWER, GEN, TEST, RESET.',
          ['POWER', 'GEN', 'TEST', 'RESET'], ['GEN', 'POWER', 'RESET', 'TEST']),
        choose('Handback', 'The station is stable. What next?', 
          ['Reopen immediately', 'Run a full test launch and check the backup log', 'Switch the generator off', 'Send guests home'], 1)
      ]
    },
    {
      id: 'rita-major-2', rideId: 'rita', severity: 2, title: 'Train stalled on the first turn after the launch',
      brief: 'A train has stalled on the first turn after the launch. Guests are on board and shaken.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Evacuation harnesses', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the ride', 'Switch OFF Launch Drive and Traction Power. Turn Anti-Rollback ON.',
          [sw('Launch Drive', true, false), sw('Traction Power', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (30-45%).', 'Restraint pressure', 30, 45),
        code('Evacuation order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['EVAC', 'BRAKE', 'RELEASE', 'HARNESS']),
        choose('Evacuation route', 'How do guests leave the train?', 
          ['Walk along the track alone', 'With the evacuation team along the marked walkway', 'Jump down from the train', 'Stay seated'], 1)
      ]
    },
    {
      id: 'rita-major-3', rideId: 'rita', severity: 2, title: 'Train valleyed in a dip',
      brief: 'A train has valleyed in a dip after a launch abort. Guests are on board and a recovery is needed.',
      steps: [
        multi('Request resources', 'Select all you need for a safe recovery.', 
          ['Evacuation team', 'Recovery winch', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate for recovery', 'Switch OFF Traction Power and Launch Drive. Turn Winch Control ON.',
          [sw('Traction Power', true, false), sw('Launch Drive', true, false), sw('Winch Control', false, true)], 'Isolate'),
        hold('Winch tension', 'Build winch tension into the green zone (45-60%).', 'Winch tension', 45, 60),
        code('Recovery order', 'Enter: RELEASE, WINCH, BRAKE, RESET.',
          ['RELEASE', 'WINCH', 'BRAKE', 'RESET'], ['WINCH', 'RESET', 'RELEASE', 'BRAKE']),
        choose('After the evacuation', 'Guests are off and the train is back. What now?', 
          ['Reopen immediately', 'Inspect the wheels and track, then run three test launches', 'Close the park', 'Blame the sensor'], 1)
      ]
    },
    {
      id: 'rita-major-4', rideId: 'rita', severity: 2, title: 'Train stuck in the launch straight',
      brief: 'A train is stuck in the launch straight before the tunnel. Guests are on board.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Tunnel lighting', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Secure the launch', 'Switch OFF Launch Power and Launch Drive. Turn Tunnel Lights ON.',
          [sw('Launch Power', true, false), sw('Launch Drive', true, false), sw('Tunnel Lights', false, true)], 'Secure launch'),
        hold('Release launch pressure', 'Bleed launch pressure into the green zone (15-25%).', 'Launch pressure', 15, 25),
        code('Evacuation order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['RELEASE', 'LIGHTS', 'EVAC', 'BRAKE']),
        choose('Evacuation route', 'How do guests leave the launch straight?', 
          ['Walk along the launch track alone', 'Walk out with the evacuation team along the lit walkway', 'Crawl under the train', 'Wait in the train'], 1)
      ]
    },
    {
      id: 'rita-major-5', rideId: 'rita', severity: 2, title: 'Guest with a heart condition unwell after the launch',
      brief: 'A guest feels unwell after a launch abort. The train is on the brake run.',
      steps: [
        multi('Request resources', 'Select all you need for this incident.', 
          ['Evacuation team', 'First aid team', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the ride', 'Switch OFF Launch Drive and Traction Power. Turn Evac Lighting ON.',
          [sw('Launch Drive', true, false), sw('Traction Power', true, false), sw('Evac Lighting', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (30-45%).', 'Restraint pressure', 30, 45),
        code('Evacuation order', 'Enter: FIRST AID, LIGHT, RELEASE, EVAC.',
          ['FIRST AID', 'LIGHT', 'RELEASE', 'EVAC'], ['RELEASE', 'FIRST AID', 'EVAC', 'LIGHT']),
        choose('Guest care', 'The first aider is with the guest. What next?', 
          ['Send the guest back to the queue', 'Stay with the guest until the medical team takes over, then log the incident', 'Reopen the ride at once', 'Close the park'], 1)
      ]
    },
    {
      id: 'rita-major-6', rideId: 'rita', severity: 2, title: 'Emergency stop - brake indicator warning',
      brief: 'An emergency stop has left a loaded train on the brake run. The brakes show a warning.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Evacuation harnesses', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the brakes', 'Switch OFF Brake Control and Launch Drive. Turn Anti-Rollback ON.',
          [sw('Brake Control', true, false), sw('Launch Drive', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Brake pressure', 'Set brake pressure into the green zone (35-50%).', 'Brake pressure', 35, 50),
        code('Evacuation order', 'Enter: BRAKE, LIGHT, RELEASE, EVAC.',
          ['BRAKE', 'LIGHT', 'RELEASE', 'EVAC'], ['LIGHT', 'EVAC', 'BRAKE', 'RELEASE']),
        choose('Evacuation route', 'How do guests leave the train?', 
          ['Walk along the track alone', 'With the evacuation team along the marked walkway', 'Jump down from the train', 'Stay seated'], 1)
      ]
    },
    {
      id: 'rita-critical-2', rideId: 'rita', severity: 3, title: 'Two-train collision on the final turn',
      brief: 'Two trains have collided on the final turn and riders are injured. Emergency services are needed now.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the rescue. Ambulance for the injured riders. Police for the collision.'),
        toggles('Isolate all power', 'Switch OFF Launch Power, Launch Drive and Traction Power.',
          [sw('Launch Power', true, false), sw('Launch Drive', true, false), sw('Traction Power', true, false)], 'Isolate'),
        hold('Release launch pressure', 'Bleed launch pressure into the green zone (15-25%).', 'Launch pressure', 15, 25),
        code('Emergency order', 'Enter: BRAKE, RELEASE, LOCK, RESET.',
          ['BRAKE', 'RELEASE', 'LOCK', 'RESET'], ['LOCK', 'BRAKE', 'RESET', 'RELEASE']),
        choose('Scene control', 'What do you do while the emergency services are on scene?', 
          ['Confirm the isolation and preserve the scene', 'Take over first aid', 'Film the scene', 'Leave the park'], 0)
      ]
    },
    {
      id: 'rita-critical-3', rideId: 'rita', severity: 3, title: 'Fire in the launch tunnel',
      brief: 'A fire has started in the launch tunnel. Guests are on the brake run and crews are inside the tunnel.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the tunnel rescue. Ambulance for smoke inhalation.'),
        toggles('Isolate the tunnel', 'Switch OFF Launch Power, Launch Drive and Boost Power. Turn Tunnel Lights ON.',
          [sw('Launch Power', true, false), sw('Launch Drive', true, false), sw('Boost Power', true, false), sw('Tunnel Lights', false, true)], 'Isolate'),
        hold('Release launch pressure', 'Bleed launch pressure into the green zone (15-25%).', 'Launch pressure', 15, 25),
        code('Evacuation order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['BRAKE', 'RELEASE', 'LIGHTS', 'EVAC']),
        choose('Fire service handover', 'What do you tell the fire officer first?', 
          ['Isolation status, guest count and the tunnel layout', 'A cup of tea', 'The queue time', 'Nothing'], 0)
      ]
    },
    {
      id: 'rita-critical-4', rideId: 'rita', severity: 3, title: 'Guest thrown from the train on a failed launch',
      brief: 'A seat restraint opened during a launch. A guest has been hurt and is lying in the launch tunnel.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the tunnel. Ambulance for the injured guest. Police for the incident.'),
        toggles('Isolate the launch', 'Switch OFF Launch Power, Launch Drive and Boost Power.',
          [sw('Launch Power', true, false), sw('Launch Drive', true, false), sw('Boost Power', true, false)], 'Isolate'),
        hold('Release launch pressure', 'Bleed launch pressure into the green zone (15-25%).', 'Launch pressure', 15, 25),
        code('Rescue order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['HARNESS', 'EVAC', 'RELEASE', 'BRAKE']),
        choose('Handover', 'What do you hand the incident commander first?', 
          ['Isolation status, guest count and the tunnel layout', 'A coffee', 'The queue time', 'Nothing'], 0)
      ]
    },
    {
      id: 'rita-critical-5', rideId: 'rita', severity: 3, title: 'Overhead access platform collapsed onto the track',
      brief: 'An access platform has collapsed onto the launch track. A crew member is hurt. Emergency services are needed now.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the lift. Ambulance for the hurt crew member. Police for the incident.'),
        toggles('Isolate the launch', 'Switch OFF Launch Power, Launch Drive and Traction Power.',
          [sw('Launch Power', true, false), sw('Launch Drive', true, false), sw('Traction Power', true, false)], 'Isolate'),
        hold('Release launch pressure', 'Bleed launch pressure into the green zone (15-25%).', 'Launch pressure', 15, 25),
        code('Rescue order', 'Enter: BRAKE, TRACK, RELEASE, RESET.',
          ['BRAKE', 'TRACK', 'RELEASE', 'RESET'], ['TRACK', 'RESET', 'BRAKE', 'RELEASE']),
        choose('After the rescue', 'What happens to the ride now?', 
          ['Reopen tomorrow', 'It stays closed until a full investigation', 'Reopen for one train', 'Open only the front row'], 1)
      ]
    },
    {
      id: 'rita-critical-6', rideId: 'rita', severity: 3, title: 'Train derailed in the launch tunnel',
      brief: 'A train has derailed in the launch tunnel and guests are trapped with injuries. Emergency services are needed now.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the tunnel rescue. Ambulance for the injured guests. Police for the derailment.'),
        toggles('Isolate the tunnel', 'Switch OFF Launch Power, Launch Drive and Boost Power. Turn Tunnel Lights ON.',
          [sw('Launch Power', true, false), sw('Launch Drive', true, false), sw('Boost Power', true, false), sw('Tunnel Lights', false, true)], 'Isolate'),
        hold('Release launch pressure', 'Bleed launch pressure into the green zone (15-25%).', 'Launch pressure', 15, 25),
        code('Rescue order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['BRAKE', 'EVAC', 'LIGHTS', 'RELEASE']),
        choose('Scene control', 'What do you do while the emergency services are on scene?', 
          ['Confirm the isolation and preserve the scene', 'Take over first aid', 'Film the scene', 'Leave the park'], 0)
      ]
    },

    /* ---------------- THIRTEEN ---------------- */
    {
      id: 'thirteen-minor-2', rideId: 'thirteen', severity: 0, title: 'Crypt door sensor fault',
      brief: 'The crypt door sensor reads as blocked, but the door is clear. The ride is held.',
      steps: [
        choose('Read the panel', 'Crypt door: CLEAR. Door sensor: BLOCKED. Brakes: OK. What is the fault?', 
          ['Door sensor fault', 'Door is blocked', 'Brake fault', 'Hydraulic fault'], 0,
          'The camera shows the door is clear.'),
        toggles('Isolate the crypt', 'Switch OFF Door Control and Sensor Power. Leave Station Controls ON.',
          [sw('Door Control', true, false), sw('Station Controls', true, true), sw('Sensor Power', true, false)], 'Isolate'),
        slider('Sensor gap', 'Set the door sensor gap into the green zone (3.0-4.0 mm).', 'Sensor gap', 0, 8, 3.0, 4.0, 6.1, ' mm'),
        code('Door reset', 'Enter: DOOR, SENSOR, TEST, RESET.',
          ['DOOR', 'SENSOR', 'TEST', 'RESET'], ['TEST', 'DOOR', 'RESET', 'SENSOR'])
      ]
    },
    {
      id: 'thirteen-minor-3', rideId: 'thirteen', severity: 0, title: 'Crypt light fault',
      brief: 'The crypt lights have failed. The ride is held until the show is checked.',
      steps: [
        choose('Read the panel', 'Crypt lights: NO OUTPUT. Light bus: OK. What is the fault?', 
          ['Crypt light unit fault', 'Brake failure', 'Wheel flat spot', 'Lift fault'], 0),
        toggles('Isolate the lights', 'Switch OFF Crypt Light Circuit and Station Power. Leave Comms ON.',
          [sw('Crypt Light Circuit', true, false), sw('Station Power', true, false), sw('Comms', true, true)], 'Isolate'),
        bolts('Fit the new light unit', 'Tighten all four bolts on the crypt light unit.', 4),
        code('Light reset', 'Enter: LIGHT, CRYPT, TEST, RESET.',
          ['LIGHT', 'CRYPT', 'TEST', 'RESET'], ['CRYPT', 'RESET', 'LIGHT', 'TEST'])
      ]
    },
    {
      id: 'thirteen-minor-4', rideId: 'thirteen', severity: 0, title: 'Lift chain tension warning',
      brief: 'The lift chain tension warning has tripped. The ride is held at the station.',
      steps: [
        choose('Read the panel', 'Chain tension: LOW. Motor: OK. Brakes: OK. What is the fault?', 
          ['Chain tension fault', 'Brake fault', 'Wheel fault', 'Sensor fault'], 0),
        toggles('Isolate the lift', 'Switch OFF Lift Motor and Traction Power. Leave Station Controls ON.',
          [sw('Lift Motor', true, false), sw('Station Controls', true, true), sw('Traction Power', true, false)], 'Isolate'),
        slider('Chain tension', 'Set the chain tension into the green zone (10-12 kN).', 'Chain tension', 6, 16, 10, 12, 7.6, ' kN'),
        code('Lift reset', 'Enter: CHAIN, LIFT, TEST, RESET.',
          ['CHAIN', 'LIFT', 'TEST', 'RESET'], ['LIFT', 'TEST', 'CHAIN', 'RESET'])
      ]
    },
    {
      id: 'thirteen-minor-5', rideId: 'thirteen', severity: 0, title: 'Restraint seat sensor error',
      brief: 'Seat 2 is not reporting a locked status. The train is held in the station.',
      steps: [
        choose('Read the panel', 'Seat 2 lock: NO SIGNAL. Other seats: LOCKED. What is the fault?', 
          ['Seat 2 restraint sensor', 'Brake fault', 'Chain fault', 'Lift fault'], 0),
        toggles('Isolate the station', 'Switch OFF Station Power and Restraint Bus. Leave Comms ON.',
          [sw('Station Power', true, false), sw('Comms', true, true), sw('Restraint Bus', true, false)], 'Isolate'),
        bolts('Refit the sensor', 'Tighten all four bolts on the seat 2 sensor.', 4),
        code('Restraint reset', 'Enter: SEAT 2, SENSOR, LOCK, RESET.',
          ['SEAT 2', 'SENSOR', 'LOCK', 'RESET'], ['LOCK', 'RESET', 'SEAT 2', 'SENSOR'])
      ]
    },
    {
      id: 'thirteen-minor-6', rideId: 'thirteen', severity: 0, title: 'Drop track position warning',
      brief: 'The drop track position sensor reads halfway. The ride is held before the crypt.',
      steps: [
        choose('Read the panel', 'Drop track position: 50%. Sensor: MISREAD. Hydraulics: OK. What is the fault?', 
          ['Position sensor fault', 'Drop track stuck', 'Hydraulic failure', 'Lift fault'], 0,
          'The hydraulics are fine. The sensor is misreading.'),
        toggles('Isolate the drop track', 'Switch OFF Drop Track Drive and Sensor Power. Leave Station Controls ON.',
          [sw('Drop Track Drive', true, false), sw('Station Controls', true, true), sw('Sensor Power', true, false)], 'Isolate'),
        bolts('Refit the sensor', 'Tighten all four bolts on the drop track position sensor.', 4),
        code('Position reset', 'Enter: SENSOR, POSITION, DROP, RESET.',
          ['SENSOR', 'POSITION', 'DROP', 'RESET'], ['DROP', 'RESET', 'SENSOR', 'POSITION'])
      ]
    },
    {
      id: 'thirteen-medium-2', rideId: 'thirteen', severity: 1, title: 'Train stalled on the vertical lift',
      brief: 'A train has stalled on the vertical lift near the top. Guests are on board.',
      steps: [
        choose('First action', 'A loaded train is stalled on the vertical lift. What first?', 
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
      id: 'thirteen-medium-3', rideId: 'thirteen', severity: 1, title: 'Drop track pressure low',
      brief: 'The drop track hydraulic pressure is low. The ride is held before the crypt.',
      steps: [
        choose('Read the panel', 'Drop track pressure: LOW. Pump: STOPPED. Accumulator: OK. What is the cause?', 
          ['Drop track pump fault', 'Lift fault', 'Wheel fault', 'Sensor fault'], 0),
        toggles('Isolate the drop track', 'Switch OFF Drop Track Pump and Drop Track Drive. Leave Comms ON.',
          [sw('Drop Track Pump', true, false), sw('Drop Track Drive', true, false), sw('Comms', true, true)], 'Isolate'),
        slider('Drop pressure', 'Set drop track pressure into the green zone (50-60 bar).', 'Drop pressure', 20, 80, 50, 60, 38, ' bar'),
        code('Drop reset', 'Enter: DROP, PUMP, TEST, RESET.',
          ['DROP', 'PUMP', 'TEST', 'RESET'], ['PUMP', 'DROP', 'RESET', 'TEST']),
        choose('Handback', 'Pressure is correct. What next?', 
          ['Reopen immediately', 'Run three test cycles with the drop track and log the result', 'Send a loaded train at once', 'Ignore it'], 1)
      ]
    },
    {
      id: 'thirteen-medium-4', rideId: 'thirteen', severity: 1, title: 'Crypt show effects fault',
      brief: 'The crypt show effects have stopped in mid-show. The ride is held.',
      steps: [
        choose('Read the panel', 'Crypt effects: NO OUTPUT. Show control: OK. What is the fault?', 
          ['Effect controller fault', 'Brake failure', 'Chain fault', 'Restraint fault'], 0),
        toggles('Isolate the effects', 'Switch OFF Effect Controller and Crypt Light Circuit. Leave Comms ON.',
          [sw('Effect Controller', true, false), sw('Crypt Light Circuit', true, false), sw('Comms', true, true)], 'Isolate'),
        bolts('Fit the new controller', 'Tighten all four bolts on the effect controller.', 4),
        code('Effect reset', 'Enter: EFFECT, CRYPT, TEST, RESET.',
          ['EFFECT', 'CRYPT', 'TEST', 'RESET'], ['TEST', 'RESET', 'EFFECT', 'CRYPT']),
        choose('Handback', 'The show cycles on test. What next?', 
          ['Reopen immediately', 'Run three test cycles and watch the crypt on camera', 'Send a loaded train at once', 'Close the ride for the day'], 1)
      ]
    },
    {
      id: 'thirteen-medium-5', rideId: 'thirteen', severity: 1, title: 'Brake run fault',
      brief: 'A brake caliper on the final run is loose and the brake test has failed. A train is held at the station.',
      steps: [
        choose('First action', 'The brake test has failed. What first?', 
          ['Send a loaded train', 'Isolate the brakes and hold the station', 'Increase the lift speed', 'Ignore the warning'], 1),
        toggles('Isolate the brakes', 'Switch OFF Brake Power and Drive. Turn Holding Brake ON.',
          [sw('Brake Power', true, false), sw('Drive', true, false), sw('Holding Brake', false, true)], 'Isolate'),
        bolts('Tighten the caliper bolts', 'Tighten all four brake caliper bolts.', 4),
        hold('Brake pressure test', 'Hold the test and release in the green zone (45-60%).', 'Brake pressure', 45, 60),
        code('Brake reset', 'Enter: BRAKE, HOLD, TEST, RESET.',
          ['BRAKE', 'HOLD', 'TEST', 'RESET'], ['HOLD', 'BRAKE', 'RESET', 'TEST'])
      ]
    },
    {
      id: 'thirteen-medium-6', rideId: 'thirteen', severity: 1, title: 'Crypt door will not open',
      brief: 'The crypt door will not open on test. A train is held at the station.',
      steps: [
        choose('First action', 'The crypt door will not open. What first?', 
          ['Force the door open', 'Isolate the door drive and hold the station', 'Send a test train', 'Ignore the warning'], 1),
        toggles('Isolate the door', 'Switch OFF Door Drive and Drop Track Drive. Leave Comms ON.',
          [sw('Door Drive', true, false), sw('Drop Track Drive', true, false), sw('Comms', true, true)], 'Isolate'),
        hold('Door motor', 'Hold the door motor until it is in the green zone (50-65%).', 'Door travel', 50, 65),
        code('Door reset', 'Enter: DOOR, CRYPT, TEST, RESET.',
          ['DOOR', 'CRYPT', 'TEST', 'RESET'], ['CRYPT', 'DOOR', 'TEST', 'RESET']),
        choose('Handback', 'The door opens on test. What next?', 
          ['Reopen immediately', 'Run three test cycles and log the result', 'Send a loaded train at once', 'Close the ride for the day'], 1)
      ]
    },
    {
      id: 'thirteen-major-2', rideId: 'thirteen', severity: 2, title: 'Train stalled near the top of the vertical lift',
      brief: 'A train is stalled at the top of the vertical lift. Guests are on board and the drop is behind them.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Evacuation harnesses', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the lift', 'Switch OFF Traction Power and Lift Motor. Turn Anti-Rollback ON.',
          [sw('Traction Power', true, false), sw('Lift Motor', true, false), sw('Anti-Rollback', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (30-45%).', 'Restraint pressure', 30, 45),
        code('Evacuation order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['EVAC', 'BRAKE', 'RELEASE', 'HARNESS']),
        choose('Evacuation route', 'How do guests leave the lift?', 
          ['Climb down the structure alone', 'With the evacuation team in harnesses', 'Slide down the drop', 'Stay seated'], 1)
      ]
    },
    {
      id: 'thirteen-major-3', rideId: 'thirteen', severity: 2, title: 'Train stopped before the crypt - guests in the dark',
      brief: 'A train is stopped on the approach to the crypt. Guests are on board in the dark.',
      steps: [
        multi('Request resources', 'Select all you need for the evacuation.', 
          ['Evacuation team', 'Portable lighting', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Secure the crypt', 'Switch OFF Drop Track Drive and Lift Motor. Turn Crypt Lights ON.',
          [sw('Drop Track Drive', true, false), sw('Lift Motor', true, false), sw('Crypt Lights', false, true)], 'Secure crypt'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (35-50%).', 'Restraint pressure', 35, 50),
        code('Evacuation order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['BRAKE', 'EVAC', 'LIGHTS', 'RELEASE']),
        choose('Guest evacuation', 'How do guests leave the crypt?', 
          ['Along the track in the dark', 'With the evacuation team along the lit walkway', 'One at a time alone', 'Stay in the train'], 1)
      ]
    },
    {
      id: 'thirteen-major-4', rideId: 'thirteen', severity: 2, title: 'Guest taken ill in the crypt',
      brief: 'A guest is feeling faint in the crypt. The train is stopped and guests are on board.',
      steps: [
        multi('Request resources', 'Select all you need for this incident.', 
          ['Evacuation team', 'First aid team', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the ride', 'Switch OFF Drop Track Drive and Lift Motor. Turn Crypt Lights ON.',
          [sw('Drop Track Drive', true, false), sw('Lift Motor', true, false), sw('Crypt Lights', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (35-50%).', 'Restraint pressure', 35, 50),
        code('Evacuation order', 'Enter: FIRST AID, LIGHT, RELEASE, EVAC.',
          ['FIRST AID', 'LIGHT', 'RELEASE', 'EVAC'], ['RELEASE', 'EVAC', 'FIRST AID', 'LIGHT']),
        choose('Guest care', 'The first aider is with the guest. What next?', 
          ['Send the guest back to the queue', 'Stay with the guest until the medical team takes over, then log the incident', 'Reopen the ride at once', 'Close the park'], 1)
      ]
    },
    {
      id: 'thirteen-major-5', rideId: 'thirteen', severity: 2, title: 'Smoke in the crypt',
      brief: 'Smoke is coming from a show effect in the crypt. A train is stopped inside and guests are on board.',
      steps: [
        multi('Request resources', 'Select all you need for this incident.', 
          ['Fire & Rescue', 'Evacuation team', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the crypt', 'Switch OFF Effect Controller, Drop Track Drive and Lift Motor. Turn Crypt Lights ON.',
          [sw('Effect Controller', true, false), sw('Drop Track Drive', true, false), sw('Lift Motor', true, false), sw('Crypt Lights', false, true)], 'Isolate'),
        hold('Release restraint pressure', 'Bleed restraint pressure into the green zone (35-50%).', 'Restraint pressure', 35, 50),
        code('Evacuation order', 'Enter: BRAKE, RELEASE, EVAC, RESET.',
          ['BRAKE', 'RELEASE', 'EVAC', 'RESET'], ['EVAC', 'BRAKE', 'RESET', 'RELEASE']),
        choose('After the evacuation', 'The smoke clears. What now?', 
          ['Reopen the ride', 'Keep the ride closed, check the effect controller and log the incident', 'Just refill the smoke fluid', 'Open only the front row'], 1)
      ]
    },
    {
      id: 'thirteen-major-6', rideId: 'thirteen', severity: 2, title: 'Scare actor injured in the crypt',
      brief: 'A scare actor has slipped in the crypt and hurt a leg. The ride is stopped.',
      steps: [
        multi('Request resources', 'Select all you need for this incident.', 
          ['First aid team', 'Evacuation team', 'Medical standby', 'Press office'], [0, 1, 2], 'Request resources'),
        toggles('Isolate the crypt', 'Switch OFF Drop Track Drive and Lift Motor. Turn Crypt Lights ON.',
          [sw('Drop Track Drive', true, false), sw('Lift Motor', true, false), sw('Crypt Lights', false, true)], 'Isolate'),
        hold('Crypt lighting', 'Hold the crypt lighting test. Release in the green zone (60-75%).', 'Lighting level', 60, 75),
        code('Scene check', 'Enter: FIRST AID, LIGHT, CLEAR, RESET.',
          ['FIRST AID', 'LIGHT', 'CLEAR', 'RESET'], ['LIGHT', 'RESET', 'FIRST AID', 'CLEAR']),
        choose('After the incident', 'The actor is with the first aider. What next?', 
          ['Reopen the ride at once', 'Clear the scene, check the floor for hazards and log the incident', 'Ignore it', 'Close the park'], 1)
      ]
    },
    {
      id: 'thirteen-critical-2', rideId: 'thirteen', severity: 3, title: 'Guest injured on the vertical lift',
      brief: 'A restraint failed on the vertical lift and a guest is injured. Fire & Rescue and the Ambulance are needed now.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the lift rescue. Ambulance for the injured guest.'),
        toggles('Isolate the ride', 'Switch OFF Drop Track Drive, Lift Motor and Traction Power.',
          [sw('Drop Track Drive', true, false), sw('Lift Motor', true, false), sw('Traction Power', true, false)], 'Isolate'),
        hold('Release lock pressure', 'Set hydraulic pressure into the green zone (20-35%).', 'Hydraulic pressure', 20, 35),
        code('Rescue order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['HARNESS', 'RELEASE', 'EVAC', 'BRAKE']),
        choose('Handover', 'What do you hand the incident commander first?', 
          ['Isolation status, guest count and the lift position', 'A coffee', 'The queue time', 'Nothing'], 0)
      ]
    },
    {
      id: 'thirteen-critical-3', rideId: 'thirteen', severity: 3, title: 'Fire in the crypt',
      brief: 'Fire has broken out in the crypt. Guests are on a train inside. Fire & Rescue and the Ambulance are needed now.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the fire. Ambulance for smoke inhalation.'),
        toggles('Isolate the crypt', 'Switch OFF Drop Track Drive, Lift Motor and Effect Controller.',
          [sw('Drop Track Drive', true, false), sw('Lift Motor', true, false), sw('Effect Controller', true, false)], 'Isolate'),
        code('Evacuation order', 'Enter: ALARM, BRAKE, UNLOCK, EVAC.',
          ['ALARM', 'BRAKE', 'UNLOCK', 'EVAC'], ['UNLOCK', 'EVAC', 'ALARM', 'BRAKE']),
        choose('Fire service handover', 'What do you tell the fire officer first?', 
          ['Isolation status, guest count and the crypt layout', 'A cup of tea', 'The queue time', 'Nothing'], 0)
      ]
    },
    {
      id: 'thirteen-critical-4', rideId: 'thirteen', severity: 3, title: 'Train collision on the final turn',
      brief: 'Two trains have collided on the final turn and riders are injured. Emergency services are needed now.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the rescue. Ambulance for the injured riders. Police for the collision.'),
        toggles('Isolate all power', 'Switch OFF Drop Track Drive, Lift Motor and Traction Power.',
          [sw('Drop Track Drive', true, false), sw('Lift Motor', true, false), sw('Traction Power', true, false)], 'Isolate'),
        hold('Release lock pressure', 'Set hydraulic pressure into the green zone (20-35%).', 'Hydraulic pressure', 20, 35),
        code('Emergency order', 'Enter: BRAKE, RELEASE, LOCK, RESET.',
          ['BRAKE', 'RELEASE', 'LOCK', 'RESET'], ['LOCK', 'RESET', 'BRAKE', 'RELEASE']),
        choose('Scene control', 'What do you do while the emergency services are on scene?', 
          ['Confirm the isolation and preserve the scene', 'Take over first aid', 'Film the scene', 'Leave the park'], 0)
      ]
    },
    {
      id: 'thirteen-critical-5', rideId: 'thirteen', severity: 3, title: 'Guest struck by the drop track counterweight',
      brief: 'A guest has entered a restricted area and been struck by the drop track counterweight. The guest is seriously hurt.',
      steps: [
        call999([0, 1, 2], 'Fire & Rescue for the rescue. Ambulance for the injured guest. Police for the incident.'),
        toggles('Isolate the drop track', 'Switch OFF Drop Track Drive, Lift Motor and Traction Power.',
          [sw('Drop Track Drive', true, false), sw('Lift Motor', true, false), sw('Traction Power', true, false)], 'Isolate'),
        hold('Release lock pressure', 'Set hydraulic pressure into the green zone (20-35%).', 'Hydraulic pressure', 20, 35),
        code('Rescue order', 'Enter: BRAKE, HARNESS, RELEASE, EVAC.',
          ['BRAKE', 'HARNESS', 'RELEASE', 'EVAC'], ['RELEASE', 'HARNESS', 'EVAC', 'BRAKE']),
        choose('After the rescue', 'What happens to the drop track area now?', 
          ['Reopen tomorrow', 'It stays closed until a full investigation', 'Reopen for one train', 'Open only the front row'], 1)
      ]
    },
    {
      id: 'thirteen-critical-6', rideId: 'thirteen', severity: 3, title: 'Train stuck in the crypt with a guest unconscious',
      brief: 'A train is stuck in the crypt and a guest has fainted. Fire & Rescue and the Ambulance are needed now.',
      steps: [
        call999([0, 1], 'Fire & Rescue for the crypt rescue. Ambulance for the unconscious guest.'),
        toggles('Isolate the ride', 'Switch OFF Drop Track Drive and Lift Motor. Turn Crypt Lights ON.',
          [sw('Drop Track Drive', true, false), sw('Lift Motor', true, false), sw('Crypt Lights', false, true)], 'Isolate'),
        hold('Release lock pressure', 'Set hydraulic pressure into the green zone (20-35%).', 'Hydraulic pressure', 20, 35),
        code('Rescue order', 'Enter: LIGHTS, BRAKE, RELEASE, EVAC.',
          ['LIGHTS', 'BRAKE', 'RELEASE', 'EVAC'], ['BRAKE', 'EVAC', 'LIGHTS', 'RELEASE']),
        choose('Handover', 'What do you hand the incident commander first?', 
          ['Isolation status, guest count and the crypt layout', 'A coffee', 'The queue time', 'Nothing'], 0)
      ]
    }
  );
})();
