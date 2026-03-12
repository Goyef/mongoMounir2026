
1.1
1.1.1 use fraudshield_banking  => Resultat :  switched to db fraudshield_banking

Voir screenshots pour 1.1.2 et 1.1.3

1.1.3 db.createCollection("transactions") => Resulat: { ok: 1 }

50000 documents ont été importés

Le type de données de chaque champ après l'import est 


_id : objectId
Transaction_ID : Double
Customer_ID : Double
Transaction_Amount (in Million) : Double
Transaction_Time : String
Transaction_Date : Date
Transaction_Type : String
Merchant_ID : Double
Merchant_Category : String
Transaction_Location : String
Customer_Home_Location : String
Distance_From_Home : Double
Device_ID : Double
IP_Address : String
Card_Type : String
Account_Balance (in Million) : Double
Daily_Transaction_Count : Double
Weekly_Transaction_Count : Double
Avg_Transaction_Amount (in Million) : Double
Max_Transaction_Last_24h (in Million) : Double
Is_International_Transaction : String
Is_New_Merchant : String
Failed_Transaction_Count : Double
Unusual_Time_Transaction : String
Previous_Fraud_Count : Double
Fraud_Label : String

Certains champs sont ambigues avec des formats peuvent ressembler aux dates sans /

1.2

1.2.1 

Voir 1.1.3

1.2.2
db.transactions.updateMany(
  {},
  [
    {
      $set : {
        Is_International_Transaction : { $eq: ["$Is_International_Transaction", "Yes"] }, 
        Is_New_Merchant : { $eq: ["Is_New_Merchant", "Yes"] }, 
        Unusual_Time_Transaction : { $eq: ["Unusual_Time_Transaction", "Yes"] } 
      }
    }
  ]
)

Mise à jour des champs en comparaison sur le yes, si yes mettre true sinon false

2.1.2
{
  _id: ObjectId('69aee18cadf8f131d29a1444'),
  Transaction_ID: 902451,
  Customer_ID: 77250,
  'Transaction_Amount (in Million)': 9,
  Transaction_Time: '19:23',
  Transaction_Date: 2025-01-17T00:00:00.000Z,
  Transaction_Type: 'ATM',
  Merchant_ID: 27515,
  Merchant_Category: 'ATM',
  Transaction_Location: 'Singapore',
  Customer_Home_Location: 'Lahore',
  Distance_From_Home: 215,
  Device_ID: 480487,
  IP_Address: '140.98.205.212',
  Card_Type: 'Credit',
  'Account_Balance (in Million)': 4,
  Daily_Transaction_Count: 4,
  Weekly_Transaction_Count: 9,
  'Avg_Transaction_Amount (in Million)': 5,
  'Max_Transaction_Last_24h (in Million)': 8,
  Is_International_Transaction: false,
  Is_New_Merchant: false,
  Failed_Transaction_Count: 1,
  Unusual_Time_Transaction: false,
  Previous_Fraud_Count: 1,
  Fraud_Label: 'Normal'
}

Elle n'est pas frauduleuse

2.1.3

[{
  "_id": 15303,
  "numberOfTransactions": 6
},
{
  "_id": 88220,
  "numberOfTransactions": 6
},
{
  "_id": 43223,
  "numberOfTransactions": 6
},
{
  "_id": 10985,
  "numberOfTransactions": 6
},
{
  "_id": 11481,
  "numberOfTransactions": 5
},
{
  "_id": 51780,
  "numberOfTransactions": 5
},
{
  "_id": 53513,
  "numberOfTransactions": 5
},
{
  "_id": 62526,
  "numberOfTransactions": 5
},
{
  "_id": 19203,
  "numberOfTransactions": 5
},
{
  "_id": 42633,
  "numberOfTransactions": 5
}]

2.2.1
2667 dont 174 frauduleuses
donc 6.51 %


2.2.2
24885 dont 1530 frauduleuses
donc 6.15%

2.3.1
OK

2.4.1

3.4.2 
tkt c'est hyper ok

4.1.1
-> executionTimeMillis: 55,
-> totalDocsExamined: 49227,
-> nReturned: 470,
-> stage: 'COLLSCAN',

4.1.2
executionTimeMillis: 23
même nombre de documents examinées


nReturned : 740 
nReturned : 1036
nReturned : 240

4.2.1
-> executionTimeMillis: 2,
-> totalDocsExamined: 1650,
-> nReturned: 470,
-> stage: 'IXSCAN',

4.2.2
Egalité puis le sort et enfin la range
Après le execetution : 9ms

4.2.3
58 ms sans
4 ms avec
Même si les valeurs sont inversés l'index marche

4.3.1
Economise de l'espace donc économise des ressources
Plus ciblés donc plus rapide

4.3.2 
Ne prends pas en compte les documents avec le champ manquant

4.3.3
Pas de doublon
Avec la seconde commande regardez celle qui ont access 0 ou très bas
et les enlever

4.4.1
Voir screenshot 
Mais valeur bien à 0 