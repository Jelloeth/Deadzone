// Relative category weights apply per item. Gear is a separate draw.
export const tables = [
 ['medical','Clinic locker',.07,['medical','science','food'],[10,1,2]],
 ['military','Ordnance case',.4,['military','documents','mechanical','medical'],[8,2,1,1]],
 ['industrial','Maintenance chest',.13,['industrial','electronics','mechanical','materials'],[5,4,4,4]],
 ['domestic','Evacuation luggage',.09,['household','personal','food','documents','valuables','materials'],[4,4,4,2,1,2]],
 ['research','Field station',.15,['science','specimens','documents','artifacts','electronics'],[6,5,2,1,2]],
 ['hidden','Sealed vault',.31,['artifacts','valuables','specimens','military','science'],[6,4,2,1,1]]
].map(([id,name,gear,categories,weights])=>({id,name,gear,categories,weights}))

export const merchants = [
 ['broker','Vera / Exchange',.55,1.16,['personal','food','household','valuables'],
 'p9 pump pipe pry cedar twin rook cap shoes vest jacket sling canvas runner belt harness echo'],
 ['smith','Anton / Armory',.48,1.24,['military','mechanical'],
 'ak47 swift needle weasel hush drum bore slug viper triad border bay barge hound hill gate survey pine wind derrick quarry mill forge tube reel lance steel slab plate breach chest loop bomb dot scope brake choke silencer ext speedMag fold rest hand bipod core hollow heat chip fuse'],
 ['medic','Ines / Triage',.54,1.19,['medical','specimens','food'],
 'kit mask filter hazmat rubber medrig web satchel shard silent flare'],
 ['tech','Lev / Salvage',.51,1.17,['industrial','electronics','materials','mechanical'],
 'nail saw prod frame freight toe hike relayRig wire acid jet brake ext bipod chip'],
 ['scientist','Dr Sen / Survey',.57,1.29,['science','documents','specimens','artifacts'],
 'arc mist orbit coil visor spring tooth sink halo knot coilMod echo shard']
].map(([id,name,buy,sell,categories,ids])=>({id,name,buy,sell,categories,stock:ids.split(' ')}))

export const maps = [
 ['beltZone','Industrial Belt','factory','#57574a',1,'engine',
 'The second shift never signed out. Salvage machine parts along the cooling line.',
 'industrial industrial domestic medical military research','gas spill electric',
 'sick mite ragman robber jackal shell mole sac ox lobber spark wisp'],
 ['township','Dead Township','town','#605852',1.08,'mayor',
 'Evacuation blocks and a looted clinic. Armed squatters guard the tram lanes.',
 'domestic domestic medical military industrial','rubble water gas',
 'robber scout ragman rat riot raider spotter ranger lieutenant sick mole shade'],
 ['forest','Quarantine Forest','forest','#414d3c',1.15,'nest',
 'Pine breaks divide old pasture. Collect specimens near the forest checkpoints.',
 'research domestic medical military research','water gas radiation',
 'rat mite sick jackal stag moss sac mole shell ox ranger scout bloom'],
 ['perimeter','Research Perimeter','lab','#475657',1.32,'prism',
 'Containment failed at the test wells. Bring filters for the sample run.',
 'research research medical industrial military','gravity radiation electric spill',
 'wisp shade spark foldling bloom ball heart contractor ranger sick moss'],
 ['graveyard','Military Graveyard','base','#645a46',1.48,'major',
 'The convoy stalled at a closed gate. Expect overlapping fields of fire.',
 'military military military industrial medical research','rubble electric radiation',
 'scout robber ragman ranger spotter riot raider lobber contractor lieutenant jackal shell ball']
].map(([id,name,layout,color,difficulty,boss,description,tables,hazards,enemies])=>({
 id,name,layout,color,difficulty,boss,description,tables:tables.split(' '),hazards:hazards.split(' '),enemies:enemies.split(' ')
}))
