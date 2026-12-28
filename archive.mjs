import {randomUUID} from 'node:crypto'
export const products=[
[15,'Signature Heart Name Drops','Names',399,'Black & gold','Your name in looping gold-tone script on black, with a tiny red heart and a swinging charm.','Name'],
[17,'Personalised Bell Jhumkas','Names',499,'Ruby glitter','A red glitter bell frames your name in gold-tone script. Three little charms swing along the scalloped edge.','Name'],
[16,'Ruby Script Name Drops','Names',449,'Ruby glitter','A sweeping underline curls into a heart beneath your name. Matching round studs carry the sparkle all the way up.','Name'],
[6,'Dulhaniya Name Drops','Wedding',549,'Bell fringe, Beaded chains','A deep green circle pairs a name with की दुल्हनिया. Enter the name that should appear above the Hindi lettering.','Partner’s name'],
[1,'Shaadi Squad Medallions','Wedding',349,'Pink, Red, Green','Give each member of the wedding party their own title. Enter the full wording, such as Dulhan की सहेली, for both earrings.','Wedding title'],
[4,'Queen Crown Drops','Words',299,'Red & black','A bright red crown sits above a sweeping Queen signature on a dark outline.'],
[11,'Love Letter Drops','Words',299,'Red, White, Black','Four linked letters spell LOVE, with an open heart in place of the O.'],
[2,'Mixtape Club','Pop',249,'Pink cassette, Music notes, Pink rulers','Pick a retro cassette, a mismatched pair of musical notes or a pink geometry duo. Each selection is one pair.'],
[5,'Girl Boss Drops','Words',279,'Silver tone','Stacked block lettering stands out against a bold black outline beneath round mirrored studs.'],
[9,'Summer Treats','Pop',249,'Strawberry, Ice cream, Popcorn, Cupcake, Daisy','Take your pick from bright berries, sweet treats, striped popcorn cartons and sunny daisies.'],
[7,'After Hours','Pop',279,'Red rose, Stars, White links, Ghosts','Choose a long-stemmed rose, a cluster of stars, chunky links or smiling ghosts.'],
[3,'Mood Board Minis','Pop',229,'Blue eye, Unicorn, Do not disturb, Buzz off','A blue eye with bold lashes, a pink-maned unicorn or a cheeky message for quiet days.'],
[10,'Desi Catchphrases','Words',269,'Nakhre Wali, Kudi Pataka, Good Vibes, Proper Patola','Choose flowing script or bold block letters. Proper Patola splits the phrase across the pair.'],
[13,'Encore Drops','Pop',259,'Pink guitar, Ballerina, On and off','Heart-topped guitars and pink tutus take centre stage alongside black and white ON and OFF discs.'],
[12,'Brunch Club','Pop',239,'Avocado, Burger, Fries, Pineapple','Bring your brunch order along with bright avocado halves, layered burgers, fries or pineapples.'],
[14,'Movie Night','Pop',239,'Pizza, Popcorn, Rainbow, Butterfly','Pick a pizza slice, striped popcorn box, rainbow or delicate butterfly for your next outing.'],
[8,'Bubblegum Name Hoops','Names',399,'Hot pink','Pink lettering crosses a textured purple hoop. Enter your own name for the earrings. Necklace excluded.','Name']
].map(([photo,name,type,price,options,description,prompt=''])=>({id:randomUUID(),photo:photo+'.jpg',name,type,price,options,description,prompt}))
